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

describe("ai-assistant page source contracts", () => {
  it("renders the AI Assistant heading", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).toContain("AI Assistant");
  });

  it("imports queryAiServerFn from the ai server-fns module", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).toContain('import { queryAiServerFn } from "../lib/server-fns/ai"');
  });

  it("uses @khanect/ui Input instead of native input", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).toContain('import { Input');
    expect(source).toContain("<Input");
    expect(source).not.toContain("<input ");
  });

  it("uses @khanect/ui Button instead of native button", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).toContain("Button");
    expect(source).toContain("<Button");
    expect(source).not.toContain("<button");
  });

  it("shows a loading state with Spinner while awaiting AI response", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).toContain("Spinner");
    expect(source).toContain("<Spinner");
    expect(source).toContain("isLoading");
  });

  it("calls queryAiServerFn with session_id for conversation continuity", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).toContain("queryAiServerFn");
    expect(source).toContain("session_id");
    expect(source).toContain("sessionId");
  });

  it("handles errors gracefully and displays an error banner", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).toContain("setError");
    expect(source).toContain("border-destructive/20");
    expect(source).toContain("text-destructive");
  });

  it("does not contain the old placeholder setTimeout mock", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).not.toContain("setTimeout");
    expect(source).not.toContain("placeholder response");
  });
});

describe("ai server-fns source contracts", () => {
  it("exports queryAiServerFn", () => {
    const source = readServerFnSource("ai.ts");
    expect(source).toContain("export const queryAiServerFn");
  });

  it("uses inputValidator with AiQueryRequestSchema", () => {
    const source = readServerFnSource("ai.ts");
    expect(source).toContain(".inputValidator");
    expect(source).toContain("AiQueryRequestSchema");
  });

  it("uses tenantFunctionMiddleware", () => {
    const source = readServerFnSource("ai.ts");
    expect(source).toContain("tenantFunctionMiddleware");
  });
});
