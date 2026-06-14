import { describe, it, expect } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

describe("login form source contracts", () => {
  it("login form renders email and password fields via useAppForm", () => {
    const source = readRouteSource("_auth.login.lazy.tsx");
    // Email and password fields are rendered through AppField
    expect(source).toContain('name="email"');
    expect(source).toContain('name="password"');
    expect(source).toContain("form.AppField");
  });

  it("login form validates email is required (Valibot schema)", () => {
    const source = readRouteSource("_auth.login.lazy.tsx");
    expect(source).toContain("Email is required");
  });

  it("login form validates email format", () => {
    const source = readRouteSource("_auth.login.lazy.tsx");
    expect(source).toContain("Enter a valid email");
  });

  it("login form validates password minimum length", () => {
    const source = readRouteSource("_auth.login.lazy.tsx");
    expect(source).toContain("Password must be at least 6 characters");
  });

  it('submit button label is "Sign In"', () => {
    const source = readRouteSource("_auth.login.lazy.tsx");
    expect(source).toContain('"Sign In"');
  });

  it("login form uses useAppForm (not raw FormData)", () => {
    const source = readRouteSource("_auth.login.lazy.tsx");
    expect(source).toContain("useAppForm");
    expect(source).toContain("validators:");
    expect(source).toContain("onChange:");
    expect(source).not.toContain("new FormData");
  });

  it("login form uses form.handleSubmit for submission", () => {
    const source = readRouteSource("_auth.login.lazy.tsx");
    expect(source).toContain("form.handleSubmit");
  });

  it("login form preserves Supabase sign-in and protected redirect flow", () => {
    const source = readRouteSource("_auth.login.lazy.tsx");
    expect(source).toContain("createSupabaseBrowserClient");
    expect(source).toContain("signInWithPassword");
    expect(source).toContain("getAuthenticatedHomePath");
    expect(source).toContain("waitForBrowserAuthSession");
  });

  it("signup form preserves tenant lookup and Supabase signup flow", () => {
    const source = readRouteSource("_auth.signup.lazy.tsx");
    expect(source).toContain("createSupabaseBrowserClient");
    expect(source).toContain('.from("tenants")');
    expect(source).toContain("signUp");
    expect(source).toContain("tenant_id: tenantId");
    expect(source).toContain("navigate({");
    expect(source).toContain('to: "/login"');
  });
});
