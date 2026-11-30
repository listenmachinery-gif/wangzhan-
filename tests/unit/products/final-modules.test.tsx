// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EngineeringSupport } from "@/components/products/EngineeringSupport";
import { ProductInquiry } from "@/components/products/ProductInquiry";
import { DEFAULT_ENGINEERING_SUPPORT_CONTENT } from "@/lib/engineering-support/config";
import { DEFAULT_PRODUCT_INQUIRY_CONTENT } from "@/lib/product-inquiry/config";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("EngineeringSupport", () => {
  it("renders the approved four-column content as semantic HTML with no Chinese copy", () => {
    render(<EngineeringSupport content={DEFAULT_ENGINEERING_SUPPORT_CONTENT} />);

    expect(screen.getByRole("heading", { level: 2, name: "Confidence Beyond the Machine." })).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(screen.getByRole("heading", { level: 3, name: "Quality Control" })).toBeInTheDocument();
    expect(screen.getByText("Strict inspection standards")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/[\u3400-\u9fff]/u);
    expect(screen.getByTestId("engineering-support").style.getPropertyValue("--es-title-size")).toBe("60px");
  });

  it("hides disabled columns and the entire disabled module", () => {
    const content = structuredClone(DEFAULT_ENGINEERING_SUPPORT_CONTENT);
    content.services[1].enabled = false;
    const visible = render(<EngineeringSupport content={content} />);
    expect(screen.getAllByRole("article")).toHaveLength(3);
    visible.unmount();

    const disabled = render(<EngineeringSupport content={{ ...content, enabled: false }} />);
    expect(disabled.container).toBeEmptyDOMElement();
  });
});

describe("ProductInquiry", () => {
  it("renders the approved engineering benefits and complete accessible inquiry form", () => {
    render(<ProductInquiry content={DEFAULT_PRODUCT_INQUIRY_CONTENT} />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Let's Find the Right Machine for Your Production.");
    expect(screen.getByText("Right Machine")).toHaveAttribute("data-accent", "true");
    expect(screen.getAllByTestId("product-inquiry-service")).toHaveLength(4);
    expect(screen.getByRole("textbox", { name: /Full Name/ })).toBeRequired();
    expect(screen.getByRole("textbox", { name: /Business Email/ })).toBeRequired();
    expect(screen.getByRole("combobox", { name: /Machine of Interest/ })).toBeRequired();
    expect(screen.getByRole("textbox", { name: /Project Requirements/ })).toBeRequired();
    expect(screen.getByRole("button", { name: /Submit Your Inquiry/i })).toBeInTheDocument();
  });

  it("posts the real inquiry payload once and reports the server response", async () => {
    const user = userEvent.setup();
    let resolveRequest: ((value: Response) => void) | undefined;
    const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>(
      () => new Promise<Response>((resolve) => { resolveRequest = resolve; }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<ProductInquiry content={DEFAULT_PRODUCT_INQUIRY_CONTENT} />);

    await user.type(screen.getByRole("textbox", { name: /Full Name/ }), "Alex Buyer");
    await user.type(screen.getByRole("textbox", { name: /Company Name/ }), "Acme Metal");
    await user.type(screen.getByRole("textbox", { name: /Business Email/ }), "alex@example.com");
    await user.type(screen.getByRole("textbox", { name: /Country \/ Region/ }), "Germany");
    await user.selectOptions(screen.getByRole("combobox", { name: /Machine of Interest/ }), "Press Brakes");
    await user.type(screen.getByRole("textbox", { name: /Project Requirements/ }), "Bend 6 mm mild steel at 3200 mm.");
    await user.click(screen.getByRole("button", { name: /Submit Your Inquiry/i }));
    await user.click(screen.getByRole("button", { name: /Sending/i }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({
      name: "Alex Buyer",
      company: "Acme Metal",
      email: "alex@example.com",
      country: "Germany",
      productInterest: "Press Brakes",
      requirement: "Bend 6 mm mild steel at 3200 mm.",
    });

    resolveRequest?.(new Response(JSON.stringify({ message: "Inquiry received." }), { status: 202 }));
    await waitFor(() => expect(screen.getByText("Inquiry received.")).toBeInTheDocument());
  });

  it("shows server failure feedback without a fake success state", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ message: "Inquiry intake is temporarily unavailable." }),
      { status: 503 },
    )));
    render(<ProductInquiry content={DEFAULT_PRODUCT_INQUIRY_CONTENT} />);

    fireEvent.change(screen.getByRole("textbox", { name: /Full Name/ }), { target: { value: "Buyer" } });
    fireEvent.change(screen.getByRole("textbox", { name: /Business Email/ }), { target: { value: "buyer@example.com" } });
    fireEvent.change(screen.getByRole("combobox", { name: /Machine of Interest/ }), { target: { value: "Shearing Machines" } });
    fireEvent.change(screen.getByRole("textbox", { name: /Project Requirements/ }), { target: { value: "Please quote a line." } });
    fireEvent.submit(screen.getByRole("form", { name: "Request a quote" }));

    expect(await screen.findByText("Inquiry intake is temporarily unavailable.")).toBeInTheDocument();
    expect(screen.queryByText(/received/i)).not.toBeInTheDocument();
  });
});
