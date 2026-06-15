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

describe("new patient form source contracts", () => {
  it("new patient form renders first_name, last_name, email, phone, gender, date_of_birth fields", () => {
    const source = readRouteSource("_authenticated._admin.patients.new.lazy.tsx");
    expect(source).toContain('name="first_name"');
    expect(source).toContain('name="last_name"');
    expect(source).toContain('name="email"');
    expect(source).toContain('name="phone"');
    expect(source).toContain('name="gender"');
    expect(source).toContain('name="date_of_birth"');
  });

  it('first_name field shows "First name is required" validation message', () => {
    const source = readRouteSource("_authenticated._admin.patients.new.lazy.tsx");
    expect(source).toContain("CreatePatientInputSchema");
    // The schema carries the validation message
    const schemaSource = readFileSync(
      path.resolve(__dirname, "../../../../../packages/data-layer/src/contracts/patients.ts"),
      "utf8",
    );
    expect(schemaSource).toContain("First name is required");
  });

  it("email field validation is provided by CreatePatientInputSchema", () => {
    const schemaSource = readFileSync(
      path.resolve(__dirname, "../../../../../packages/data-layer/src/contracts/patients.ts"),
      "utf8",
    );
    expect(schemaSource).toContain("Enter a valid email");
  });

  it('submit button label is "Create Patient"', () => {
    const source = readRouteSource("_authenticated._admin.patients.new.lazy.tsx");
    expect(source).toContain('"Create Patient"');
  });

  it("form default values are all empty strings", () => {
    const source = readRouteSource("_authenticated._admin.patients.new.lazy.tsx");
    expect(source).toMatch(/first_name:\s*["']/);
    expect(source).toMatch(/last_name:\s*["']/);
    expect(source).toMatch(/email:\s*["']/);
  });

  it("form uses useAppForm with CreatePatientInputSchema", () => {
    const source = readRouteSource("_authenticated._admin.patients.new.lazy.tsx");
    expect(source).toContain("useAppForm");
    expect(source).toContain("CreatePatientInputSchema");
    expect(source).toContain("form.AppField");
    expect(source).toContain("createPatientServerFn");
  });
});

describe("createPatientServerFn source contracts", () => {
  it("exports createPatientServerFn", () => {
    const source = readServerFnSource("patients.ts");
    expect(source).toContain("export const createPatientServerFn");
  });

  it("uses inputValidator with CreatePatientInputSchema for defense-in-depth", () => {
    const source = readServerFnSource("patients.ts");
    expect(source).toContain(".inputValidator");
    expect(source).toContain("CreatePatientInputSchema");
  });

  it("uses tenantFunctionMiddleware for tenant isolation", () => {
    const source = readServerFnSource("patients.ts");
    expect(source).toContain("tenantFunctionMiddleware");
  });
});

describe("insertTenantPatient source contracts", () => {
  it("exports insertTenantPatient function", () => {
    const source = readServerDataSource("patients-data.ts");
    expect(source).toContain("export async function insertTenantPatient");
  });

  it("inserts with tenant_id for RLS isolation", () => {
    const source = readServerDataSource("patients-data.ts");
    expect(source).toContain("tenant_id: tenantId");
  });
});
