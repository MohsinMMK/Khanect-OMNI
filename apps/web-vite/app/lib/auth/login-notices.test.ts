import { describe, expect, it } from "vite-plus/test";
import { LOGIN_NOTICES, parseLoginSearch } from "./login-notices";

describe("parseLoginSearch", () => {
  it.each(Object.keys(LOGIN_NOTICES))("keeps the known notice %s", (notice) => {
    expect(parseLoginSearch({ notice })).toEqual({ notice });
  });

  it.each([
    [{}],
    [{ notice: "<script>alert(1)</script>" }],
    [{ notice: "toString" }],
    [{ notice: "__proto__" }],
    [{ notice: 1 }],
    [{ message: "Your account is locked, call +91 …" }],
  ])("drops unknown or free-text values: %j", (search) => {
    expect(parseLoginSearch(search as Record<string, unknown>)).toEqual({});
  });
});
