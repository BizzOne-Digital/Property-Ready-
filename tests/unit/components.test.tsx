// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element, @typescript-eslint/no-explicit-any
  default: ({ src, alt, onError, fill: _f, priority: _p, unoptimized: _u, sizes: _s, ...rest }: any) => (void _f, void _p, void _u, void _s, <img src={src} alt={alt} onError={onError} {...rest} />),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }) }));

import { QuoteForm } from "@/components/site/QuoteForm";
import { CmsImage, PLACEHOLDER } from "@/components/site/CmsImage";
import { LocalImageField } from "@/components/admin/LocalImageField";
import { Header } from "@/components/site/Header";

beforeAll(() => {
  // jsdom lacks modal dialog support.
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
});
afterEach(() => vi.unstubAllGlobals());

const futureDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toISOString().slice(0, 10);
};

async function fillQuote() {
  const u = userEvent.setup();
  await u.type(screen.getByLabelText("Full name"), "Jordan Client");
  await u.type(screen.getByLabelText("Phone number"), "289 555 0134");
  await u.type(screen.getByLabelText("Email address"), "jordan@example.com");
  await u.type(screen.getByLabelText("Property location"), "Mississauga");
  await u.selectOptions(screen.getByLabelText("Type of cleaning"), "Deep Cleaning");
  fireEvent.change(screen.getByLabelText("Preferred date"), { target: { value: futureDate() } });
  return u;
}

describe("QuoteForm", () => {
  it("shows field errors and does not submit when invalid", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<QuoteForm />);
    await userEvent.click(screen.getByRole("button", { name: /request my free quote/i }));
    expect(await screen.findByText("Full name is required.")).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Please choose a type of cleaning.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid email before sending", async () => {
    vi.stubGlobal("fetch", vi.fn());
    render(<QuoteForm />);
    const u = await fillQuote();
    await u.clear(screen.getByLabelText("Email address"));
    await u.type(screen.getByLabelText("Email address"), "nope");
    await u.click(screen.getByRole("button", { name: /request my free quote/i }));
    expect(await screen.findByText("Please enter a valid email address.")).toBeInTheDocument();
  });

  it("shows a loading state, then a success message", async () => {
    let resolve!: (r: Response) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((r) => (resolve = r))));
    render(<QuoteForm />);
    const u = await fillQuote();
    await u.click(screen.getByRole("button", { name: /request my free quote/i }));
    expect(await screen.findByRole("button", { name: /sending/i })).toBeDisabled();
    await act(async () => resolve(new Response(JSON.stringify({ ok: true }), { status: 201 })));
    expect(await screen.findByText(/your request is with us/i)).toBeInTheDocument();
  });

  it("shows the server's error message on failure", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: false, error: "Too many attempts. Please wait a few minutes and try again." }), { status: 429 })));
    render(<QuoteForm />);
    const u = await fillQuote();
    await u.click(screen.getByRole("button", { name: /request my free quote/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/too many attempts/i);
  });
});

describe("CmsImage", () => {
  it("uses the placeholder for legacy /uploads paths", () => {
    render(<CmsImage src="/uploads/old.jpg" alt="Legacy" fill />);
    expect(screen.getByAltText("Legacy")).toHaveAttribute("src", PLACEHOLDER);
  });
  it("falls back to the placeholder when an image fails to load", () => {
    render(<CmsImage src="/api/uploads/gallery/1790000000000-a1b2c3d4e5f60789.png" alt="Deleted" fill />);
    const img = screen.getByAltText("Deleted");
    fireEvent.error(img);
    expect(screen.getByAltText("Deleted")).toHaveAttribute("src", PLACEHOLDER);
  });
});

describe("LocalImageField", () => {
  const url = "/api/uploads/pages/1790000000000-a1b2c3d4e5f60789.webp";
  const file = () => new File([new Uint8Array([1, 2, 3])], "a.png", { type: "image/png" });

  it("previews the existing image and offers Replace and Remove", () => {
    render(<LocalImageField label="Hero" value={url} onChange={() => {}} folder="pages" />);
    expect(screen.getByAltText("Hero preview")).toHaveAttribute("src", url);
    expect(screen.getByRole("button", { name: /replace/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /remove/i })).toBeInTheDocument();
  });

  it("uploads with multipart FormData (no manual Content-Type) and reports the saved URL", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, url }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const onChange = vi.fn();
    const { container } = render(<LocalImageField label="Hero" value="" onChange={onChange} folder="gallery" />);
    await userEvent.upload(container.querySelector('input[type="file"]') as HTMLInputElement, file());
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(url));
    const [target, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(target).toBe("/api/upload");
    expect(init.headers).toBeUndefined();
    const body = init.body as FormData;
    expect(body.get("folder")).toBe("gallery");
    expect(body.get("file")).toBeInstanceOf(File);
  });

  it("reports null when the image is removed", async () => {
    const onChange = vi.fn();
    render(<LocalImageField label="Hero" value={url} onChange={onChange} folder="pages" />);
    await userEvent.click(screen.getByRole("button", { name: /remove/i }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("shows an accessible error when the upload fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: false, error: "Images must be 4 MB or smaller." }), { status: 413 })));
    const onChange = vi.fn();
    const { container } = render(<LocalImageField label="Hero" value="" onChange={onChange} folder="pages" />);
    await userEvent.upload(container.querySelector('input[type="file"]') as HTMLInputElement, file());
    expect(await screen.findByRole("alert")).toHaveTextContent("Images must be 4 MB or smaller.");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("rejects oversized files before uploading", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<LocalImageField label="Hero" value="" onChange={() => {}} folder="pages" maxBytes={2} />);
    await userEvent.upload(container.querySelector('input[type="file"]') as HTMLInputElement, file());
    expect(await screen.findByRole("alert")).toHaveTextContent(/limit/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("Header", () => {
  it("opens and closes the mobile navigation menu", async () => {
    render(<Header />);
    const dialog = screen.getByRole("dialog", { hidden: true });
    expect(dialog).not.toHaveAttribute("open");
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(dialog).toHaveAttribute("open");
    expect(screen.getAllByRole("link", { name: /book a cleaning/i }).length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(dialog).not.toHaveAttribute("open");
  });
});
