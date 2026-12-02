import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

/**
 * SafeMessage (AGENTS.md "Errors"): screens never show an Error's own text. Server functions and
 * Supabase can put table names, constraints and SQL states in `error.message`, so the UI shows a
 * fixed message for the action that failed instead. Logging the raw error is fine.
 */
const appDir = resolve(import.meta.dirname, "..");

function* uiFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "__tests__", "test", "e2e"].includes(entry.name) || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* uiFiles(full);
    else if (entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx")) yield full;
  }
}

/** Lines that only log or rethrow the raw error are allowed. */
const LOGGING = /console\.|captureException|logger\.|reportError|throw new /;
/** An Error variable (e, err, error, mutation.error, updateError…) reaching `.message`. */
const RAW_MESSAGE = /\b(e|ex|err|\w*[eE]rror)\??\.message\b/;
/** Sign-in and sign-up pages are rebuilt in Stage 7, which owns their error copy. */
const LATER_STAGE = /^routes\/_auth\.|^components\/kloq\//;

describe("SafeMessage in the UI", () => {
  it("no screen renders, toasts or stores an Error's raw message", () => {
    const offenders = [...uiFiles(appDir)].flatMap((file) => {
      const rel = relative(appDir, file).replaceAll("\\", "/");
      if (LATER_STAGE.test(rel)) return [];
      return readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, i) => (RAW_MESSAGE.test(line) && !LOGGING.test(line) ? [`${rel}:${i + 1}`] : []));
    });
    expect(offenders).toEqual([]);
  });
});
