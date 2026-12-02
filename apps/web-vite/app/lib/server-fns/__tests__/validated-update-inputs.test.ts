import { describe, expect, it } from "vite-plus/test";
import * as v from "valibot";
import {
  ANONYMIZATION_JOB_STATUSES,
  UpdateAnonymizationJobServerInputSchema,
  UpdateConsentServerInputSchema,
} from "../compliance-extended";
import { UpdateReminderServerInputSchema } from "../engagement";

/**
 * The update server functions validate with these schemas and forward the PARSED value, so
 * anything the schema does not describe (e.g. a smuggled tenant_id) never reaches the backend.
 */
const ID = "00000000-0000-4000-8000-000000000001";

describe("updateConsentServerFn input", () => {
  it("returns only the validated fields", () => {
    const parsed = v.parse(UpdateConsentServerInputSchema, {
      id: ID,
      input: { status: "revoked", tenant_id: "other-tenant", patient_id: "x" },
      extra: true,
    });

    expect(parsed).toEqual({ id: ID, input: { status: "revoked" } });
  });

  it("rejects an unknown consent status", () => {
    expect(() =>
      v.parse(UpdateConsentServerInputSchema, { id: ID, input: { status: "deleted" } }),
    ).toThrow();
  });

  it("rejects a missing or non-uuid id", () => {
    expect(() => v.parse(UpdateConsentServerInputSchema, { input: { status: "revoked" } })).toThrow();
    expect(() =>
      v.parse(UpdateConsentServerInputSchema, { id: "1; drop", input: { status: "revoked" } }),
    ).toThrow();
  });
});

describe("updateAnonymizationJobServerFn input", () => {
  it("allows exactly the statuses of the anonymization_jobs CHECK constraint", () => {
    expect(ANONYMIZATION_JOB_STATUSES).toEqual(["pending", "processing", "completed", "failed"]);
  });

  it.each(ANONYMIZATION_JOB_STATUSES)("accepts %s", (status) => {
    expect(v.parse(UpdateAnonymizationJobServerInputSchema, { id: ID, status })).toEqual({
      id: ID,
      status,
    });
  });

  it.each(["running", "approved", "", "COMPLETED"])("rejects %j", (status) => {
    expect(() => v.parse(UpdateAnonymizationJobServerInputSchema, { id: ID, status })).toThrow();
  });

  it("drops fields the schema does not describe", () => {
    expect(
      v.parse(UpdateAnonymizationJobServerInputSchema, {
        id: ID,
        status: "failed",
        download_url: "https://attacker.test",
      }),
    ).toEqual({ id: ID, status: "failed" });
  });
});

describe("updateReminderServerFn input", () => {
  it("returns only the validated reminder fields", () => {
    const parsed = v.parse(UpdateReminderServerInputSchema, {
      id: ID,
      input: { status: "cancelled", tenant_id: "other-tenant" },
    });

    expect(parsed).toEqual({ id: ID, input: { status: "cancelled" } });
  });

  it("rejects an invalid reminder type", () => {
    expect(() =>
      v.parse(UpdateReminderServerInputSchema, { id: ID, input: { type: "carrier-pigeon" } }),
    ).toThrow();
  });

  it("rejects a missing id", () => {
    expect(() => v.parse(UpdateReminderServerInputSchema, { input: {} })).toThrow();
  });
});

describe("the update server functions forward the parsed value", () => {
  it.each([
    ["compliance-extended.ts", ["UpdateConsentServerInputSchema", "UpdateAnonymizationJobServerInputSchema"]],
    ["engagement.ts", ["UpdateReminderServerInputSchema"]],
  ] as const)("%s validates via v.parse(schema, input) and returns it", async (file, schemas) => {
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const source = readFileSync(resolve(import.meta.dirname, "..", file), "utf8");

    for (const schema of schemas) {
      expect(source).toContain(`.validator((input: unknown) => v.parse(${schema}, input))`);
    }
    // No validator that parses and then returns the raw object.
    expect(source).not.toMatch(/return obj as/);
  });
});
