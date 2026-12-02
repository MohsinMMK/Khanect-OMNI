import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import * as middleware from "../middleware";

/**
 * AGENTS.md "JWT": every server function is an RPC endpoint, so each one runs
 * `jwtInterceptorMiddleware` FIRST — either inline (`.middleware([jwtInterceptorMiddleware, …])`)
 * or through a shared array in the same file whose first entry is jwtInterceptorMiddleware.
 */
const appDir = resolve(import.meta.dirname, "../../..");

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "__tests__", "test", "e2e"].includes(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(full);
    else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) yield full;
  }
}

const SERVER_FN = /createServerFn\(\{[^}]*\}\)\s*\.(\w+)\(\s*(\[\s*)?(\w+)/g;

function serverFnsMissingJwtFirst(file: string): string[] {
  const source = readFileSync(file, "utf8");
  const rel = relative(appDir, file).replaceAll("\\", "/");
  const offenders: string[] = [];
  for (const match of source.matchAll(SERVER_FN)) {
    const [, method, inlineArray, firstName] = match;
    const line = source.slice(0, match.index).split("\n").length;
    const jwtFirst =
      method === "middleware" &&
      (inlineArray
        ? firstName === "jwtInterceptorMiddleware"
        : new RegExp(`const ${firstName} = \\[\\s*jwtInterceptorMiddleware\\b`).test(source));
    if (!jwtFirst) offenders.push(`${rel}:${line}`);
  }
  return offenders;
}

describe("server function middleware", () => {
  it("every createServerFn runs jwtInterceptorMiddleware first", () => {
    const offenders = [...sourceFiles(appDir)].flatMap(serverFnsMissingJwtFirst);
    expect(offenders).toEqual([]);
  });

  it("finds the server functions it checks (guards against a silently broken scan)", () => {
    const placeholders = readFileSync(resolve(appDir, "lib/server-fns/placeholders.ts"), "utf8");
    expect([...placeholders.matchAll(SERVER_FN)]).toHaveLength(1);
    expect(placeholders).toMatch(
      /\.middleware\(\[jwtInterceptorMiddleware, tenantFunctionMiddleware\]\)/,
    );
  });

  it("no longer exports the always-allow authorizationCheckMiddleware stub", () => {
    expect(Object.keys(middleware)).not.toContain("authorizationCheckMiddleware");
  });
});
