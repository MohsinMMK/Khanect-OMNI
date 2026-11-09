import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { useIsMobile } from "./use-mobile";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const originalWidth = window.innerWidth;
const originalMatchMedia = window.matchMedia;

function renderAtWidth(width: number): boolean {
  window.innerWidth = width;
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;

  let observed: boolean | undefined;
  function Probe() {
    observed = useIsMobile();
    return null;
  }
  const container = document.createElement("div");
  const root = createRoot(container);
  act(() => root.render(createElement(Probe)));
  act(() => root.unmount());
  return observed!;
}

afterEach(() => {
  window.innerWidth = originalWidth;
  window.matchMedia = originalMatchMedia;
});

describe("useIsMobile (coss md breakpoint = 800px)", () => {
  it("799px is mobile", () => {
    expect(renderAtWidth(799)).toBe(true);
  });

  it("800px is desktop", () => {
    expect(renderAtWidth(800)).toBe(false);
  });
});
