import { describe, expect, it } from "vite-plus/test";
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
