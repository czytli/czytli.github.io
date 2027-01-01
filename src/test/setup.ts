import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

beforeEach(() => {
  // jsdom has no scrolling.
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  cleanup();
  // Some tests run in Node, without a window.
  if (typeof window !== "undefined") window.localStorage.clear();
  vi.unstubAllGlobals();
});
