/**
 * The patient and staff pages open a view drawer and, from it, an edit drawer beside it.
 * The two are sibling coss Drawers (each portal holds drawer-backdrop + drawer-viewport >
 * drawer-popup), so the stacking rules in globals.css must target that coss DOM:
 * - the page is dimmed once (the view drawer's backdrop is hidden while edit is open);
 * - the view drawer's visible strip sits above the edit backdrop and stays clickable;
 * - the edit drawer sits above the view drawer;
 * - the view drawer's 84% shift composes with the coss slide (no inline transform).
 *
 * The app's drawer-stack rules from globals.css are injected into the test document and
 * checked against the real rendered DOM with getComputedStyle.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import { PatientEditSheet } from "./components/patient/PatientEditSheet";
import { PatientViewSheet } from "./components/patient/PatientViewSheet";
import { StaffEditSheet } from "./components/staff/StaffEditSheet";
import { StaffViewSheet } from "./components/staff/StaffViewSheet";

const GLOBALS_CSS = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

/**
 * Rules (top-level or one level nested) whose selector targets the coss drawer DOM.
 * Whitespace is collapsed because happy-dom rejects a line break inside `:has(...)`,
 * which the formatter may introduce and browsers accept.
 */
function drawerRules(css: string): string[] {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+\{[^{}]*\}/g) ?? [];
  return rules
    .map((rule) => rule.replace(/\s+/g, " ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").trim())
    .filter((rule) => /data-slot="drawer-(backdrop|viewport|popup)"/.test(rule.split("{")[0]));
}

const patient = {
  id: "11111111-2222-3333-4444-555555555555",
  first_name: "Asha",
  last_name: "Rao",
  email: "asha@example.com",
  phone: "9876543210",
  created_at: "2026-01-01T00:00:00.000Z",
} as Parameters<typeof PatientViewSheet>[0]["patient"];

const staff = {
  id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
  tenant_id: "tenant-1",
  user_id: "user-1",
  first_name: "Ravi",
  last_name: "Kumar",
  email: "ravi@example.com",
  role: "provider",
  created_at: "2026-01-01T00:00:00.000Z",
} as unknown as Parameters<typeof StaffViewSheet>[0]["staff"];

const noop = () => {};

type PairRenderer = (editOpen: boolean) => ReactElement;

const pairs: Array<[string, PairRenderer]> = [
  [
    "patient",
    (editOpen) => (
      <>
        <PatientViewSheet
          patient={patient}
          open
          onOpenChange={noop}
          onEdit={noop}
          editOpen={editOpen}
        />
        <PatientEditSheet
          patient={patient}
          open={editOpen}
          onOpenChange={noop}
          onSave={noop}
          viewSheetOpen
        />
      </>
    ),
  ],
  [
    "staff",
    (editOpen) => (
      <>
        <StaffViewSheet staff={staff} open onOpenChange={noop} onEdit={noop} editOpen={editOpen} />
        <StaffEditSheet
          staff={staff}
          open={editOpen}
          onOpenChange={noop}
          onSave={noop}
          viewSheetOpen
        />
      </>
    ),
  ],
];

/** The [view, edit] parts in DOM order (the view drawer's portal is rendered first). */
function drawerParts() {
  const backdrops = [...document.querySelectorAll<HTMLElement>('[data-slot="drawer-backdrop"]')];
  const viewports = [...document.querySelectorAll<HTMLElement>('[data-slot="drawer-viewport"]')];
  const popups = [...document.querySelectorAll<HTMLElement>('[data-slot="drawer-popup"]')];
  return {
    view: { backdrop: backdrops[0], viewport: viewports[0], popup: popups[0] },
    edit: { backdrop: backdrops[1], viewport: viewports[1], popup: popups[1] },
  };
}

function zIndex(element: HTMLElement): number {
  return Number.parseInt(getComputedStyle(element).zIndex, 10);
}

// coss DrawerBackdrop / DrawerViewport are `fixed inset-0 z-50` (packages/ui drawer.tsx).
const COSS_DRAWER_Z = 50;

describe("globals.css drawer stack rules", () => {
  let style: HTMLStyleElement;

  beforeEach(() => {
    style = document.createElement("style");
    style.textContent = drawerRules(GLOBALS_CSS).join("\n");
    document.head.append(style);
  });

  afterEach(() => {
    style.remove();
  });

  it("drops the dead rule for the pre-coss sheet DOM", () => {
    expect(GLOBALS_CSS).not.toContain("sheet-overlay");
    expect(GLOBALS_CSS).not.toContain("sheet-content");
    expect(drawerRules(GLOBALS_CSS).length).toBeGreaterThan(0);
  });

  it.each(pairs)(
    "%s: every drawer stack selector matches the rendered coss DOM",
    (_name, renderPair) => {
      render(renderPair(true));
      for (const rule of drawerRules(GLOBALS_CSS)) {
        const selectorList = rule.split("{")[0];
        for (const selector of selectorList.split(/,(?![^(]*\))/)) {
          expect(
            document.querySelectorAll(selector.trim()).length,
            `selector matches nothing: ${selector.trim()}`,
          ).toBeGreaterThan(0);
        }
      }
    },
  );

  it.each(pairs)("%s: dims the page once while edit is open", (_name, renderPair) => {
    render(renderPair(true));
    const { view, edit } = drawerParts();

    expect(getComputedStyle(view.backdrop).opacity).toBe("0");
    expect(getComputedStyle(view.backdrop).pointerEvents).toBe("none");
    expect(getComputedStyle(edit.backdrop).opacity).not.toBe("0");
  });

  it.each(pairs)(
    "%s: keeps the view strip above the edit backdrop and the edit drawer on top",
    (_name, renderPair) => {
      render(renderPair(true));
      const { view, edit } = drawerParts();

      // Sibling portals: each viewport is its own stacking context, so the order must be
      // set on the viewports, not on the popups inside them.
      expect(zIndex(view.viewport)).toBeGreaterThan(COSS_DRAWER_Z);
      expect(zIndex(edit.viewport)).toBeGreaterThan(zIndex(view.viewport));

      // Full-screen viewports let clicks through; only the popups take them, so the
      // view strip beside the edit drawer stays clickable.
      expect(getComputedStyle(view.viewport).pointerEvents).toBe("none");
      expect(getComputedStyle(edit.viewport).pointerEvents).toBe("none");
      expect(getComputedStyle(view.popup).pointerEvents).toBe("auto");
      expect(getComputedStyle(edit.popup).pointerEvents).toBe("auto");
    },
  );

  it.each(pairs)("%s: leaves a lone view drawer untouched", (_name, renderPair) => {
    render(renderPair(false));
    const { view } = drawerParts();

    expect(getComputedStyle(view.backdrop).opacity).not.toBe("0");
    expect(getComputedStyle(view.backdrop).pointerEvents).not.toBe("none");
    expect(getComputedStyle(view.viewport).pointerEvents).not.toBe("none");
    expect(Number.isNaN(zIndex(view.viewport)) || zIndex(view.viewport) <= COSS_DRAWER_Z).toBe(
      true,
    );
  });

  it.each(pairs)(
    "%s: shifts the view drawer without overriding the coss slide transform",
    (_name, renderPair) => {
      for (const editOpen of [false, true]) {
        const { unmount } = render(renderPair(editOpen));
        const { view } = drawerParts();

        // An inline transform/transition beats coss's data-starting-style / data-ending-style
        // and swipe transforms, so the drawer would neither slide nor follow a swipe.
        expect(view.popup.style.transform).toBe("");
        expect(view.popup.style.transition).toBe("");
        // The 84% shift uses the separate CSS `translate` property, which composes with it.
        expect(view.popup.className.includes("translate-x-[84%]")).toBe(editOpen);
        unmount();
      }
    },
  );
});
