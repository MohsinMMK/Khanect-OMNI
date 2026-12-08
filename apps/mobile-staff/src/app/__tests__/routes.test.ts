/**
 * Guards against navigating to screens that do not exist.
 *
 * expo-router treats `patient/[id]_vitals.tsx` as a *static* segment, so
 * `router.push('/patient/<id>/vitals')` silently hit "Unmatched route". Nested
 * dynamic screens must live in `patient/[id]/<name>.tsx`.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { STAFF_ROUTES } from "@khanect/shared/navigation";

const APP_DIR = join(__dirname, "..");
const ROUTE_GROUPS = ["", "(tabs)"];

function screenExists(route: string): boolean {
  const segment = route === "index" ? "" : route;
  return ROUTE_GROUPS.some((group) =>
    [`${segment}.tsx`, join(segment, "index.tsx"), join(segment, "_layout.tsx")]
      .filter((candidate) => candidate !== ".tsx")
      .some((candidate) => existsSync(join(APP_DIR, group, candidate))),
  );
}

describe("staff app routes", () => {
  it.each(Object.values(STAFF_ROUTES))('shared deep-link route "%s" has a screen file', (route) => {
    expect(screenExists(route)).toBe(true);
  });

  it.each(["vitals", "icu-vitals", "note"])(
    'patient sub-screen "%s" is a nested dynamic route',
    (screen) => {
      expect(existsSync(join(APP_DIR, "patient", "[id]", `${screen}.tsx`))).toBe(true);
    },
  );

  it("has no legacy underscore-suffixed dynamic route files", () => {
    const patientDir = join(APP_DIR, "patient");
    expect(readdirSync(patientDir).filter((file) => /^\[id\]_.+\.tsx$/.test(file))).toEqual([]);
  });

  it("every patient sub-route pushed from the detail screen resolves to a file", () => {
    const source = readFileSync(join(APP_DIR, "patient", "[id]", "index.tsx"), "utf8");
    const pushed = [...source.matchAll(/router\.push\(`\/patient\/\$\{[^}]+\}\/([\w-]+)`\)/g)].map(
      (m) => m[1]!,
    );

    expect(pushed.sort()).toEqual(["icu-vitals", "note", "vitals"]);
    for (const screen of pushed) {
      expect(existsSync(join(APP_DIR, "patient", "[id]", `${screen}.tsx`))).toBe(true);
    }
  });

  it("every Stack.Screen declared in the root layout maps to a screen file", () => {
    const layout = readFileSync(join(APP_DIR, "_layout.tsx"), "utf8");
    const names = [...layout.matchAll(/<Stack\.Screen\s+name="([^"]+)"/g)].map((m) => m[1]!);

    expect(names).toEqual(expect.arrayContaining(["patient/[id]/index", "patient/[id]/vitals"]));
    for (const name of names) {
      const exists =
        existsSync(join(APP_DIR, `${name}.tsx`)) ||
        existsSync(join(APP_DIR, name, "_layout.tsx")) ||
        existsSync(join(APP_DIR, name, "index.tsx"));
      expect(exists, `Stack.Screen "${name}" has no file`).toBe(true);
    }
  });
});
