import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";

// Route handlers call revalidatePath; there is no Next cache in tests.
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));

// RTL auto-cleanup needs Vitest globals; do it explicitly for DOM tests.
afterEach(async () => {
  if (typeof document !== "undefined") (await import("@testing-library/react")).cleanup();
});
