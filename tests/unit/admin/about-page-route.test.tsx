import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getBySlug: vi.fn(),
  redirect: vi.fn((href: string) => { throw new Error(`redirect:${href}`); }),
}));

vi.mock("@/lib/auth/guards", () => ({
  requirePermission: vi.fn().mockResolvedValue({ id: "editor", email: "editor@zyron.test", name: "Editor", roles: ["CONTENT_EDITOR"] }),
}));
vi.mock("@/lib/services/page-service", () => ({
  PageService: class {
    getBySlug = mocks.getBySlug;
  },
}));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

import AdminAboutPage from "@/app/admin/about/page";

describe("About ZYRON admin shortcut", () => {
  beforeEach(() => vi.clearAllMocks());

  it("opens the editable delivery-process module directly", async () => {
    mocks.getBySlug.mockResolvedValue({ id: "company-page" });

    await expect(AdminAboutPage()).rejects.toThrow("redirect:/admin/pages/company-page/edit?node=about-global-delivery");
    expect(mocks.redirect).toHaveBeenCalledWith("/admin/pages/company-page/edit?node=about-global-delivery");
  });
});
