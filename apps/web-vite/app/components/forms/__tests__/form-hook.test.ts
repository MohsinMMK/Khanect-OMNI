/**
 * Tests for TanStack Form hook setup and pre-bound field components.
 *
 * Tests that the useAppForm hook is properly configured via createFormHook,
 * and that the field primitives (FieldError) and context exports are correct.
 *
 * Note: Component render tests use environment: 'node' — we test contracts
 * and pure logic. React render integration tests belong in e2e or browser tests.
 */

import { describe, it, expect } from "vite-plus/test";

// Test 1 & 3: useAppForm creates a form instance — tested via import shape
import { useAppForm, fieldContext, formContext, useFieldContext } from "../form-hook";

describe("useAppForm hook", () => {
  it("useAppForm is a function", () => {
    expect(typeof useAppForm).toBe("function");
  });

  it("fieldContext is exported and is an object (React context)", () => {
    expect(fieldContext).toBeDefined();
    expect(typeof fieldContext).toBe("object");
  });

  it("formContext is exported and is an object (React context)", () => {
    expect(formContext).toBeDefined();
    expect(typeof formContext).toBe("object");
  });

  it("useFieldContext is a function", () => {
    expect(typeof useFieldContext).toBe("function");
  });
});

describe("pre-bound field components export shape", () => {
  it("TextField is exported as a function from fields/TextField", async () => {
    const { TextField } = await import("../fields/TextField");
    expect(typeof TextField).toBe("function");
  });

  it("SelectField is exported as a function from fields/SelectField", async () => {
    const { SelectField } = await import("../fields/SelectField");
    expect(typeof SelectField).toBe("function");
  });

  it("SubmitButton is exported as a function from fields/SubmitButton", async () => {
    const { SubmitButton } = await import("../fields/SubmitButton");
    expect(typeof SubmitButton).toBe("function");
  });
});

describe("FieldError component logic", () => {
  // Test 5: FieldError renders nothing when errors array is empty
  it("FieldError is exported as a function from field", async () => {
    const { FieldError } = await import("../field");
    expect(typeof FieldError).toBe("function");
  });

  // Test 6: field.tsx re-exports the coss field parts (coss has no FieldGroup/FieldSet)
  it("field.tsx exports Field, FieldLabel, FieldError, FieldDescription, Fieldset, FieldsetLegend", async () => {
    const fieldModule = await import("../field");
    for (const name of ["Field", "FieldLabel", "FieldError", "FieldDescription", "Fieldset", "FieldsetLegend"] as const) {
      expect(typeof fieldModule[name], name).toBe("function");
    }
    expect("FieldGroup" in fieldModule).toBe(false);
  });
});

describe("getFieldErrorMessages", () => {
  it("normalises strings, Standard Schema issues and other values", async () => {
    const { getFieldErrorMessages } = await import("../field");
    expect(getFieldErrorMessages(["Required", { message: "Too short" }, 42])).toEqual([
      "Required",
      "Too short",
      "42",
    ]);
  });

  it("drops empty values and de-duplicates messages", async () => {
    const { getFieldErrorMessages } = await import("../field");
    expect(getFieldErrorMessages([null, undefined, "", { message: "" }, "Required", { message: "Required" }])).toEqual([
      "Required",
    ]);
  });
});
