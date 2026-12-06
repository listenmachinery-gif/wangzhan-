// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApplicationContentEditor } from "@/components/admin/applications/ApplicationContentEditor";
import { ApplicationsWorkspace } from "@/components/admin/applications/ApplicationsWorkspace";
import { EquipmentVerificationPanel } from "@/components/admin/applications/EquipmentVerificationPanel";
import type { ApplicationContentDocument } from "@/lib/applications/content-schema";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }) }));

const document: ApplicationContentDocument = {
  schemaVersion: 1, template: "APPLICATIONS_HUB", locale: "en", eyebrow: "APPLICATIONS", title: "Sheet Metal Applications Hub", subtitle: "Engineered for what you build.", intro: "Explore complete manufacturing routes for real sheet metal parts and production requirements.",
  hero: { mediaAssetId: null, src: "/products/applications/hero.webp", mobileSrc: null, alt: "Industrial sheet metal applications", caption: "", focalPoint: { x: 50, y: 50 }, fit: "cover" },
  sections: [
    { id: "one", type: "INTRO", eyebrow: "", title: "First section", description: "First", visible: true, order: 0, layoutVariant: "STANDARD", theme: "LIGHT", items: [] },
    { id: "two", type: "CARD_GRID", eyebrow: "", title: "Second section", description: "Second", visible: true, order: 1, layoutVariant: "DENSE", theme: "WARM", items: [] },
  ],
  faqs: [{ id: "faq", question: "How is the correct process selected?", answer: "Review the material, geometry, tolerance and production volume before selecting equipment.", enabled: true, order: 0 }],
  cta: { title: "Discuss your application", description: "Share the part and requirements with our engineering team.", primary: { label: "Talk to an Engineer", href: "/contact" }, secondary: null },
  seo: { title: "Sheet Metal Manufacturing Applications | ZYRON", description: "Explore sheet metal manufacturing applications, processes and verified production solutions from ZYRON.", canonical: "/applications", openGraphTitle: "Sheet Metal Manufacturing Applications | ZYRON", openGraphDescription: "Explore sheet metal manufacturing applications, processes and verified production solutions from ZYRON.", openGraphMediaId: null, robotsIndex: true, primaryKeyword: "sheet metal applications" },
  provenance: { sourceVersion: "1.0.0", sourceIndustryIds: [], sourceMembershipIds: [], processCodes: [], engineeringReviewRequired: true },
};

const record = { id: "doc-1", key: "hub:hub:en", entityType: "HUB", entityId: "hub", locale: "en", pathname: "/applications", draftContent: document, publishedContent: null, status: "DRAFT", version: 1, publishedVersion: null, publishedAt: null, coverMediaId: null, updatedAt: "2026-12-07T00:00:00.000Z", versions: [{ id: "v1", version: 1, action: "CREATE", createdAt: "2026-12-07T00:00:00.000Z" }] };

describe("Applications admin", () => {
  beforeEach(() => vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ ...record, version: 2 }) }))));
  afterEach(() => cleanup());

  it("shows uncapped totals and page controls in the workspace", () => {
    render(<ApplicationsWorkspace initial={{ items: [record], total: 429, page: 1, limit: 30, pages: 15 }} canWrite canPublish />);
    expect(screen.getByText("429 条内容")).toBeInTheDocument();
    expect(screen.getByText(/第 1 \/ 15 页/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "编辑 Sheet Metal Applications Hub" })).toHaveAttribute("href", "/admin/applications/content/doc-1");
  });

  it("edits copy, image metadata, section order and visibility, FAQ, CTA and SEO", () => {
    render(<ApplicationContentEditor initialRecord={record} media={[]} canWrite canPublish />);
    fireEvent.change(screen.getByLabelText("页面标题"), { target: { value: "Updated Applications Hub" } });
    fireEvent.change(screen.getByLabelText("图片替代文本"), { target: { value: "Updated industrial applications" } });
    fireEvent.change(screen.getByLabelText("焦点 X"), { target: { value: "62" } });
    fireEvent.click(screen.getByLabelText("隐藏区块 First section"));
    fireEvent.click(screen.getByLabelText("下移区块 First section"));
    fireEvent.change(screen.getByLabelText("FAQ 问题 1"), { target: { value: "Updated FAQ question?" } });
    fireEvent.change(screen.getByLabelText("主按钮文字"), { target: { value: "Request Engineering Review" } });
    fireEvent.change(screen.getByLabelText("SEO 标题"), { target: { value: "Updated Sheet Metal Applications | ZYRON" } });
    expect(screen.getByDisplayValue("Updated Applications Hub")).toBeInTheDocument();
    expect(screen.getByDisplayValue("62")).toBeInTheDocument();
    expect(screen.getAllByTestId("applications-section-row")[0]).toHaveTextContent("Second section");
  });

  it("supports save, publish and rollback while respecting permissions", async () => {
    const { rerender } = render(<ApplicationContentEditor initialRecord={record} media={[]} canWrite canPublish />);
    fireEvent.click(screen.getByRole("button", { name: "保存草稿" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByRole("button", { name: "发布到前台" })).not.toBeDisabled());
    fireEvent.click(screen.getByRole("button", { name: "发布到前台" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByRole("button", { name: "回滚到版本 1" })).not.toBeDisabled());
    fireEvent.click(screen.getByRole("button", { name: "回滚到版本 1" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
    rerender(<ApplicationContentEditor initialRecord={record} media={[]} canWrite={false} canPublish={false} />);
    expect(screen.queryByRole("button", { name: "保存草稿" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "发布到前台" })).not.toBeInTheDocument();
  });

  it("requires a catalogue link before verifying candidate equipment", async () => {
    render(<EquipmentVerificationPanel initial={{ items: [{ id: "candidate-1", equipmentNameEn: "Candidate shear", processCode: "SHEARING", verificationStatus: "DRAFT", catalogProductId: null, catalogModelId: null, notes: null, updatedAt: "2026-12-07T00:00:00.000Z", catalogProduct: null, catalogModel: null, step: { process: { code: "SHEARING", nameEn: "Shearing" } }, membership: { id: "membership", sourceNameEn: "Cabinet", industry: { nameEn: "Electrical", slug: "electrical" } } }], total: 1, page: 1, limit: 30, pages: 1 }} products={[{ id: "product-1", name: "Verified Shear", slug: "verified", models: [] }]} canWrite />);
    fireEvent.change(screen.getByLabelText("核验状态 Candidate shear"), { target: { value: "VERIFIED" } });
    fireEvent.click(screen.getByRole("button", { name: "保存核验 Candidate shear" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("必须关联真实在售产品或型号");
  });
});
