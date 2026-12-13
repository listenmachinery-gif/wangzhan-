// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProductDetailInquiry } from "@/components/product-detail/ProductDetailInquiry";
import { createProductDetailDraft } from "@/lib/product-detail/migration";
import {
  resolveShearingInquiryDescription,
  shearingInquiryProductName,
} from "@/lib/product-detail/shearing-public-content";

const quoteContent = createProductDetailDraft({
  productId: "small-electric-id",
  slug: "compact-electric-shearing-machine",
  name: "Small Electric Shearing Machine",
  summary: "Compact electric shear.",
  description: "Verified product description.",
  categoryName: "Shearing Machines",
  image: "/products/small-electric.png",
  imageAlt: "Small electric shearing machine",
  modules: [],
  legacy: { highlights: [], specs: [], applications: [], options: [] },
}).sections["request-a-quote"];

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("shearing inquiry public identity", () => {
  it.each([
    ["hydraulic-guillotine-shear", "Hydraulic Guillotine Shearing Machine"],
    ["hydraulic-swing-beam-shear", "Hydraulic Swing Beam Shearing Machine"],
    ["energy-saving-electric-shearing-machine", "Energy-Saving Electric Shearing Machine"],
    ["compact-electric-shearing-machine", "Small Electric Shearing Machine"],
    ["foot-shear", "Foot Operated Shearing Machine"],
  ])("resolves the public product name for %s", (slug, expectedName) => {
    expect(shearingInquiryProductName(slug, "Hydraulic Guillotine Shearing Machine")).toBe(expectedName);
  });

  it("replaces only the copied guillotine default description on another shear", () => {
    expect(resolveShearingInquiryDescription(
      "hydraulic-swing-beam-shear",
      "Hydraulic Swing Beam Shearing Machine",
      "The selected product, Hydraulic Guillotine Shear, will be included with your inquiry.",
    )).toBe("Your inquiry will include the Hydraulic Swing Beam Shearing Machine.");

    expect(resolveShearingInquiryDescription(
      "hydraulic-swing-beam-shear",
      "Hydraulic Swing Beam Shearing Machine",
      "Administrator-authored project guidance remains intact.",
    )).toBe("Administrator-authored project guidance remains intact.");
  });

  it("submits the canonical small-electric slug and source URL instead of the internal compact slug", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ message: "Received" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ProductDetailInquiry
      content={quoteContent}
      productName="Small Electric Shearing Machine"
      productId="small-electric-id"
      slug="compact-electric-shearing-machine"
    />);

    const form = screen.getByRole("form", { name: "Request a quote for Small Electric Shearing Machine" });
    expect(within(form).getByDisplayValue("/products/small-electric-shearing-machine")).toHaveAttribute("name", "sourcePage");

    fireEvent.change(within(form).getByLabelText(/Name/), { target: { value: "Test Buyer" } });
    fireEvent.change(within(form).getByLabelText(/Company/), { target: { value: "Test Company" } });
    fireEvent.change(within(form).getByLabelText(/Email/), { target: { value: "buyer@example.com" } });
    fireEvent.change(within(form).getByLabelText(/WhatsApp|Phone/), { target: { value: "+1 555 0100" } });
    fireEvent.change(within(form).getByLabelText(/Country/), { target: { value: "US" } });
    fireEvent.change(within(form).getByLabelText(/Requirement/), { target: { value: "Need a compact electric shear." } });
    fireEvent.submit(form);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const request = fetchMock.mock.calls[0][1] as RequestInit;
    expect(JSON.parse(String(request.body))).toMatchObject({
      productId: "small-electric-id",
      productName: "Small Electric Shearing Machine",
      productInterest: "Small Electric Shearing Machine",
      productSlug: "small-electric-shearing-machine",
      sourcePage: "/products/small-electric-shearing-machine",
    });
  });
});
