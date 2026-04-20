import { describe, it, expect } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

function readServerFnSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../lib/server-fns", filename), "utf8");
}

function readServerDataSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../lib/server", filename), "utf8");
}

describe("settings page source contracts", () => {
  it('settings page renders "Account Settings" heading', () => {
    const source = readRouteSource("_authenticated._admin.settings.tsx");
    expect(source).toContain("Account Settings");
  });

  it('profile section has a fullName field with "Name" label', () => {
    const source = readRouteSource("_authenticated._admin.settings.tsx");
    expect(source).toContain('name="fullName"');
    expect(source).toContain('"Name"');
  });

  it("empty fullName validation is provided by UpdateProfileInputSchema", () => {
    const schemaSource = readFileSync(
      path.resolve(__dirname, "../../../../../packages/data-layer/src/contracts/tenant.ts"),
      "utf8",
    );
    expect(schemaSource).toContain("Name is required");
  });

  it('submit button label is "Save Changes"', () => {
    const source = readRouteSource("_authenticated._admin.settings.tsx");
    expect(source).toContain('"Save Changes"');
  });

  it("settings form uses useAppForm with UpdateProfileInputSchema", () => {
    const source = readRouteSource("_authenticated._admin.settings.tsx");
    expect(source).toContain("useAppForm");
    expect(source).toContain("UpdateProfileInputSchema");
    expect(source).toContain("form.AppField");
    expect(source).toContain("updateProfileServerFn");
  });
});

describe("updateProfileServerFn source contracts", () => {
  it("exports updateProfileServerFn", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("export const updateProfileServerFn");
  });

  it("uses inputValidator with UpdateProfileInputSchema for defense-in-depth", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain(".inputValidator");
    expect(source).toContain("UpdateProfileInputSchema");
  });

  it("uses tenantFunctionMiddleware", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("tenantFunctionMiddleware");
  });
});

describe("settings-data source contracts", () => {
  it("exports updateUserProfile function", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("export async function updateUserProfile");
  });

  it("exports fetchUserProfile function", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("export async function fetchUserProfile");
  });

  it("updates full_name column in profiles table", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("full_name");
    expect(source).toContain("profiles");
  });
});
