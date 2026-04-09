import { describe, expect, it } from "vitest";
import { isSchemaMismatchError } from "./schema-compat";

describe("isSchemaMismatchError", () => {
  it("treats PostgREST missing relation errors as schema mismatch", () => {
    expect(
      isSchemaMismatchError({
        code: "PGRST205",
      }),
    ).toBe(true);
  });
});
