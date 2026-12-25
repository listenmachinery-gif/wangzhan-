import type { PrismaClient } from "@prisma/client";
import nodemailer from "nodemailer";
import { afterEach, describe, expect, it, vi } from "vitest";

import { InquiryProductSelectionError, InquiryService } from "@/lib/services/inquiry-service";
import { LeadNotificationService } from "@/lib/services/lead-notification-service";
import { getPublishedProductBySlug } from "@/lib/repositories/product-repository";

vi.mock("@/lib/repositories/product-repository", () => ({ getPublishedProductBySlug: vi.fn() }));
vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const slug = "torsion-bar-cnc-press-brake";
const name = "Torsion Bar CNC Press Brake";
const payload = {
  name: "Buyer", email: "buyer@example.com", requirement: "Review our part drawing.",
  productId: "wc67k-id", productSlug: slug, productName: "Wrong machine", productInterest: "Wrong machine",
  sourcePage: `/products/${slug}`,
};

function service(transport?: LeadNotificationService) {
  const create = vi.fn(async ({ data }) => ({ ...data, id: "lead-id" }));
  const transaction = {
    lead: { create, findFirst: vi.fn().mockResolvedValue(null) },
    crmStage: { findFirst: vi.fn().mockResolvedValue(null) },
    leadNotificationAttempt: { create: vi.fn().mockResolvedValue({ id: "notification-id" }) },
  };
  const database = {
    $transaction: (work: (client: typeof transaction) => unknown) => work(transaction),
    leadNotificationAttempt: { update: vi.fn().mockResolvedValue({}) },
  } as unknown as PrismaClient;
  return {
    service: new InquiryService(database, transport ?? { send: vi.fn() }, { consume: vi.fn().mockResolvedValue({ limited: false }) }),
    create,
  };
}

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("server-side press brake inquiry identity", () => {
  it("rejects a stale product ID before saving or sending", async () => {
    vi.mocked(getPublishedProductBySlug).mockResolvedValue({ source: "database", id: "wc67k-id", name } as never);
    const test = service();
    await expect(test.service.acceptInquiry({ ...payload, productId: "other-id" }, { networkKey: "test" }))
      .rejects.toBeInstanceOf(InquiryProductSelectionError);
    expect(test.create).not.toHaveBeenCalled();
  });

  it("uses the verified machine in persistence and rendered email without real delivery", async () => {
    vi.mocked(getPublishedProductBySlug).mockResolvedValue({ source: "database", id: "wc67k-id", name } as never);
    const send = vi.fn().mockResolvedValue({});
    vi.mocked(nodemailer.createTransport).mockReturnValue({ sendMail: send } as never);
    vi.stubEnv("SMTP_HOST", "mail.example.com");
    vi.stubEnv("SMTP_USER", "test@example.com");
    vi.stubEnv("SMTP_PASS", "test");
    await service(new LeadNotificationService()).service.acceptInquiry(payload, { networkKey: "test" });
    expect(send).toHaveBeenCalledWith(expect.objectContaining({
      subject: `New ZYRON inquiry — WC67K ${name}`,
      text: expect.stringContaining(`Product name: ${name}\nProduct ID: wc67k-id`),
      html: expect.stringContaining(name),
    }));
    expect(send.mock.calls[0][0].text).not.toContain("Wrong machine");
  });
});
