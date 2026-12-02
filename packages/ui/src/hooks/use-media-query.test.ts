import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { useIsMobile } from "./use-media-query";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const originalMatchMedia = window.matchMedia;

/** Evaluates the min-width/max-width queries the hook builds against a fake viewport width. */
function matchMediaAt(width: number): typeof window.matchMedia {
  return ((query: string) => {
    const min = /\(min-width: (\d+)px\)/.exec(query);
    const max = /\(max-width: (\d+)px\)/.exec(query);
    const matches = (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]));
    return {
      matches,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    };
  }) as typeof window.matchMedia;
}

function isMobileAt(width: number): boolean {
  window.matchMedia = matchMediaAt(width);
  let observed: boolean | undefined;
  function Probe() {
    observed = useIsMobile();
    return null;
  }
  const root = createRoot(document.createElement("div"));
  act(() => root.render(createElement(Probe)));
  act(() => root.unmount());
  return observed!;
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("useIsMobile (coss md breakpoint = 800px, same as Tailwind md: in globals.css)", () => {
  it("799px is mobile", () => {
    expect(isMobileAt(799)).toBe(true);
  });

  it("800px is desktop", () => {
    expect(isMobileAt(800)).toBe(false);
  });
});
