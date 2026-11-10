import { describe, it, expect } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

function readComponentSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../components/ai", filename), "utf8");
}

function readShellSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../components/shell", filename), "utf8");
}

function readServerFnSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../lib/server-fns", filename), "utf8");
}

describe("ai-assistant page source contracts", () => {
  it("renders the AI Assistant heading", () => {
    const source = readComponentSource("AIChatPanel.tsx");
    expect(source).toContain("AI Assistant");
  });

  it("imports queryAiServerFn from the ai server-fns module", () => {
    const source = readComponentSource("AIChatPanel.tsx");
    expect(source).toContain('import { queryAiServerFn } from "@/lib/server-fns/ai"');
  });

  it("uses @khanect/ui Input instead of native input", () => {
    const source = readComponentSource("AIChatPanel.tsx");
    expect(source).toContain('from "@khanect/ui"');
    expect(source).toContain("Input,");
    expect(source).toContain("<Input");
    expect(source).not.toContain("<input ");
  });

  it("uses @khanect/ui Button instead of native button", () => {
    const source = readComponentSource("AIChatPanel.tsx");
    expect(source).toContain("Button");
    expect(source).toContain("<Button");
    expect(source).not.toContain("<button");
  });

  it("shows a loading state with Spinner while awaiting AI response", () => {
    const source = readComponentSource("AIChatPanel.tsx");
    expect(source).toContain("Spinner");
    expect(source).toContain("<Spinner");
    expect(source).toContain("isLoading");
  });

  it("calls queryAiServerFn with session_id for conversation continuity", () => {
    const source = readComponentSource("AIChatPanel.tsx");
    expect(source).toContain("queryAiServerFn");
    expect(source).toContain("session_id");
    expect(source).toContain("sessionId");
  });

  it("handles errors gracefully and displays an error banner", () => {
    const source = readComponentSource("AIChatPanel.tsx");
    expect(source).toContain("setError");
    expect(source).toContain("<Alert variant=\"error\">");
    expect(source).toContain("text-destructive");
  });

  it("does not contain the old placeholder setTimeout mock", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).not.toContain("setTimeout");
    expect(source).not.toContain("placeholder response");
  });

  it("renders AIChatPanel component", () => {
    const source = readRouteSource("_authenticated._admin.ai-assistant.lazy.tsx");
    expect(source).toContain("AIChatPanel");
    expect(source).toContain('import { AIChatPanel } from "../components/ai"');
  });

  it("lets the right drawer own compact assistant rounding", () => {
    const drawerSource = readShellSource("RightSidebarDrawer.tsx");
    const panelSource = readComponentSource("AIChatPanel.tsx");

    // Inset-matching content surface (not sidebar chrome) — keep in sync with
    // RightSidebarDrawer.test.tsx source contracts.
    expect(drawerSource).toContain('data-slot="right-sidebar-panel"');
    expect(drawerSource).not.toMatch(/shadow-(sm|md|lg|xl|2xl)/);
    expect(drawerSource).not.toContain("rounded-4xl bg-sidebar");
    expect(drawerSource).not.toContain("bg-sidebar shadow-[0_0_44px");
    expect(panelSource).toContain(
      'compact && "h-full gap-0 rounded-none bg-transparent py-0 shadow-none ring-0"',
    );
    expect(panelSource).toContain('compact ? "min-h-14 rounded-none px-4 py-3" : "pb-2"');
    expect(panelSource).toContain('compact && "leading-none"');
  });
});

describe("ai server-fns source contracts", () => {
  it("exports queryAiServerFn", () => {
    const source = readServerFnSource("ai.ts");
    expect(source).toContain("export const queryAiServerFn");
  });

  it("uses validator with AiQueryRequestSchema", () => {
    const source = readServerFnSource("ai.ts");
    expect(source).toContain(".validator(");
    expect(source).toContain("AiQueryRequestSchema");
  });

  it("uses tenantFunctionMiddleware", () => {
    const source = readServerFnSource("ai.ts");
    expect(source).toContain("tenantFunctionMiddleware");
  });
});
