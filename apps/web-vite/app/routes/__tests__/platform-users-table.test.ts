import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readComponentSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../components/tables", filename), "utf8");
}

function readServerFnSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../lib/server-fns", filename), "utf8");
}

describe("platform users table tenant name source contract", () => {
  it("table component displays tenantName instead of raw UUID", () => {
    const source = readComponentSource("platform-users-table.tsx");
    expect(source).toContain("tenantName");
    expect(source).toContain("tenantLabel(row.original)");
    expect(source).not.toContain("tenantId.slice(0, 8)");
  });

  it("table mobile card also prefers tenantName with UUID fallback", () => {
    const source = readComponentSource("platform-users-table.tsx");
    expect(source).toContain("user.tenantName ?? user.tenantId?.slice(0, 8)");
  });

  it("server function search includes tenantName in filter", () => {
    const source = readServerFnSource("platform.ts");
    expect(source).toContain('user.tenantName ?? ""');
  });

  it("server function fetches tenant names via tenants table join", () => {
    const source = readServerFnSource("platform.ts");
    expect(source).toContain('.from("tenants").select("id, name")');
    expect(source).toContain("tenantMap");
    expect(source).toContain(
      "tenantName: u.tenant_id ? (tenantMap.get(u.tenant_id) ?? null) : null",
    );
  });

  it("PlatformUser interface includes tenantName", () => {
    const source = readServerFnSource("platform.ts");
    expect(source).toContain("tenantName: string | null;");
  });

  it("sort by tenantId falls back to tenantName", () => {
    const source = readServerFnSource("platform.ts");
    expect(source).toContain(
      'case "tenantId":\n            return u.tenantName ?? u.tenantId ?? ""',
    );
  });
});
