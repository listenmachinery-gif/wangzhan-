// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { EngineeringSupportEditor } from "@/components/admin/pages/EngineeringSupportEditor";
import { ProductInquiryEditor } from "@/components/admin/pages/ProductInquiryEditor";
import {
  DEFAULT_ENGINEERING_SUPPORT_CONTENT,
  type EngineeringSupportContent,
} from "@/lib/engineering-support/config";
import {
  DEFAULT_PRODUCT_INQUIRY_CONTENT,
  type ProductInquiryContent,
} from "@/lib/product-inquiry/config";

afterEach(cleanup);

function EngineeringHarness() {
  const [content, setContent] = useState<EngineeringSupportContent>(DEFAULT_ENGINEERING_SUPPORT_CONTENT);
  return <EngineeringSupportEditor content={content} onChange={setContent} />;
}

function InquiryHarness() {
  const [content, setContent] = useState<ProductInquiryContent>(DEFAULT_PRODUCT_INQUIRY_CONTENT);
  return <ProductInquiryEditor content={content} onChange={setContent} />;
}

describe("Products final module editors", () => {
  it("edits Engineering & Support copy and service content inside the page builder", async () => {
    const user = userEvent.setup();
    render(<EngineeringHarness />);
    const heading = screen.getByRole("textbox", { name: "Module heading" });
    await user.clear(heading);
    await user.type(heading, "Engineering Confidence");
    const serviceTitle = screen.getByRole("textbox", { name: "Service 1 title" });
    await user.clear(serviceTitle);
    await user.type(serviceTitle, "Verified Quality");
    expect(heading).toHaveValue("Engineering Confidence");
    expect(serviceTitle).toHaveValue("Verified Quality");
    expect(screen.getByRole("combobox", { name: "Service 1 icon" })).toHaveValue("shield-check");
  });

  it("edits inquiry copy, fields, options, and required state inside the page builder", async () => {
    const user = userEvent.setup();
    render(<InquiryHarness />);
    const formHeading = screen.getByRole("textbox", { name: "Form heading" });
    await user.clear(formHeading);
    await user.type(formHeading, "Share Your Requirements");
    const label = screen.getByRole("textbox", { name: "Full name label" });
    await user.clear(label);
    await user.type(label, "Contact Name");
    await user.click(screen.getByRole("checkbox", { name: "Company name required" }));
    expect(formHeading).toHaveValue("Share Your Requirements");
    expect(label).toHaveValue("Contact Name");
    expect(screen.getByRole("checkbox", { name: "Company name required" })).toBeChecked();
    expect((screen.getByRole("textbox", { name: "Machine options" }) as HTMLTextAreaElement).value).toContain("Shearing Machines");
  });
});
