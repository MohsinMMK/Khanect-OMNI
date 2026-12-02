import * as jestDomMatchers from "@testing-library/jest-dom/matchers";
import { cleanup } from "@testing-library/react";
import { expect, vi, beforeAll, afterEach, afterAll } from "vite-plus/test";

// Types: ./jest-dom-matchers.d.ts (Vitest 5 has no global jest.Matchers bridge).
expect.extend(jestDomMatchers);
import { server } from "./mocks/server";

// jsdom has no Web Animations API. Base UI ScrollArea (inside coss DrawerPanel, CommandList,
// DialogPanel, ...) calls element.getAnimations() on a timer after mount.
if (typeof Element.prototype.getAnimations !== "function") {
  Element.prototype.getAnimations = () => [];
}

// kloq (components/kloq) calls these without guards. Reduced motion skips most of its animations.
if (typeof window.matchMedia !== "function") {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
if (typeof Element.prototype.animate !== "function") {
  Element.prototype.animate = () =>
    ({ finished: Promise.resolve(), cancel: () => {}, finish: () => {}, onfinish: null }) as unknown as Animation;
}
if (typeof Element.prototype.scrollIntoView !== "function") {
  Element.prototype.scrollIntoView = () => {};
}
if (typeof Element.prototype.setPointerCapture !== "function") {
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.hasPointerCapture = () => false;
}

// Suppress happy-dom SVG DOM warnings that bypass console.* and write directly to stderr
const originalStderrWrite = process.stderr.write.bind(process.stderr);
process.stderr.write = ((
  chunk: unknown,
  encoding?: BufferEncoding | ((error?: Error | null) => void),
  callback?: (error?: Error | null) => void,
): boolean => {
  const text =
    typeof chunk === "string" ? chunk : Buffer.from(chunk as Uint8Array).toString("utf8");
  if (
    /The tag <(stop|linearGradient|defs|mask|clipPath|pattern|rect)> is unrecognized in this browser/i.test(
      text,
    ) ||
    /<(linearGradient|stop|defs|mask|clipPath|pattern|rect)> is using incorrect casing/i.test(text)
  ) {
    if (typeof encoding === "function") {
      encoding?.();
    } else {
      callback?.();
    }
    return true;
  }
  if (typeof encoding === "function") {
    return originalStderrWrite(chunk as string, encoding);
  }
  return originalStderrWrite(chunk as string, encoding as BufferEncoding, callback);
}) as typeof process.stderr.write;

// Suppress happy-dom SVG DOM warnings via console.* as a fallback
function shouldSuppressSvgWarning(args: unknown[]) {
  const message = typeof args[0] === "string" ? args[0] : "";
  return (
    (message.includes("is unrecognized in this browser") ||
      message.includes("is using incorrect casing")) &&
    /defs|linearGradient|stop|mask|clipPath|svg|rect|pattern/i.test(message)
  );
}

const originalWarn = console.warn;
console.warn = (...args: unknown[]) => {
  if (shouldSuppressSvgWarning(args)) return;
  originalWarn(...args);
};

const originalError = console.error;
console.error = (...args: unknown[]) => {
  if (shouldSuppressSvgWarning(args)) return;
  originalError(...args);
};

// Establish API mocking before all tests
beforeAll(() => {
  server.listen({ onUnhandledRequest: "warn" });
});

// Reset any request handlers and global state that we may add during the tests
afterEach(() => {
  cleanup();
  server.resetHandlers();
  vi.unstubAllGlobals();
});

// Clean up after the tests are finished
afterAll(() => {
  server.close();
});
