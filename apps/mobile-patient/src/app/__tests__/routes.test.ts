/**
 * Every shared deep-link route must resolve to a real screen, otherwise a
 * deep link / push notification lands on "Unmatched route".
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { PATIENT_ROUTES } from "@khanect/shared/navigation";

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

describe("patient app routes", () => {
  it.each(Object.values(PATIENT_ROUTES))(
    'shared deep-link route "%s" has a screen file',
    (route) => {
      expect(screenExists(route)).toBe(true);
    },
  );
});
