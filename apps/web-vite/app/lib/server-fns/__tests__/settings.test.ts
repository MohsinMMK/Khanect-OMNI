import { describe, it, expect } from "vite-plus/test";
import * as v from "valibot";
import {
  UpdateProfileInputSchema,
  UpdateIntegrationSettingsInputSchema,
} from "@khanect/data-layer";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readServerFnSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "..", filename), "utf8");
}

function readServerDataSource(filename: string) {
  return readFileSync(path.resolve(__dirname, "../../server", filename), "utf8");
}

describe("settings server function input validators", () => {
  describe("updateProfileServerFn / UpdateProfileInputSchema", () => {
    it("accepts valid profile input", () => {
      console.log("DEBUG SCHEMA:", UpdateProfileInputSchema);
      const input = { fullName: "Dr. Asha Rao" };
      expect(() => v.parse(UpdateProfileInputSchema, input)).not.toThrow();
    });

    it("accepts profile input with avatarUrl", () => {
      const input = { fullName: "Dr. Asha Rao", avatarUrl: "https://example.com/avatar.png" };
      expect(() => v.parse(UpdateProfileInputSchema, input)).not.toThrow();
    });

    it("rejects empty fullName", () => {
      const input = { fullName: "" };
      expect(() => v.parse(UpdateProfileInputSchema, input)).toThrow();
    });

    it("rejects fullName over 200 chars", () => {
      const input = { fullName: "a".repeat(201) };
      expect(() => v.parse(UpdateProfileInputSchema, input)).toThrow();
    });

    it("rejects avatarUrl over 2048 chars", () => {
      const input = { fullName: "Dr. Asha Rao", avatarUrl: "https://example.com/" + "a".repeat(2048) };
      expect(() => v.parse(UpdateProfileInputSchema, input)).toThrow();
    });
  });

  describe("updateIntegrationSettingsServerFn / UpdateIntegrationSettingsInputSchema", () => {
    it("accepts valid integration settings", () => {
      const input = {
        webhookUrl: "https://example.com/webhook",
        webhookEnabled: true,
        apiKey: "sk_live_12345",
      };
      expect(() => v.parse(UpdateIntegrationSettingsInputSchema, input)).not.toThrow();
    });

    it("accepts partial integration settings", () => {
      const input = { webhookEnabled: false };
      expect(() => v.parse(UpdateIntegrationSettingsInputSchema, input)).not.toThrow();
    });

    it("accepts empty webhookUrl", () => {
      const input = { webhookUrl: "" };
      expect(() => v.parse(UpdateIntegrationSettingsInputSchema, input)).not.toThrow();
    });

    it("accepts empty apiKey", () => {
      const input = { apiKey: "" };
      expect(() => v.parse(UpdateIntegrationSettingsInputSchema, input)).not.toThrow();
    });

    it("rejects http:// URLs", () => {
      const input = { webhookUrl: "http://example.com/webhook" };
      expect(() => v.parse(UpdateIntegrationSettingsInputSchema, input)).toThrow();
    });

    it("rejects ftp:// URLs", () => {
      const input = { webhookUrl: "ftp://example.com/webhook" };
      expect(() => v.parse(UpdateIntegrationSettingsInputSchema, input)).toThrow();
    });

    it("rejects URLs without protocol", () => {
      const input = { webhookUrl: "example.com/webhook" };
      expect(() => v.parse(UpdateIntegrationSettingsInputSchema, input)).toThrow();
    });

    it("rejects apiKey over 500 chars", () => {
      const input = { apiKey: "a".repeat(501) };
      expect(() => v.parse(UpdateIntegrationSettingsInputSchema, input)).toThrow();
    });

    it("rejects webhookUrl over 2048 chars", () => {
      const input = { webhookUrl: "https://example.com/" + "a".repeat(2048) };
      expect(() => v.parse(UpdateIntegrationSettingsInputSchema, input)).toThrow();
    });
  });
});

describe("settings server function source contracts", () => {
  it("exports getIntegrationSettingsServerFn", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("export const getIntegrationSettingsServerFn");
  });

  it("exports updateIntegrationSettingsServerFn", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("export const updateIntegrationSettingsServerFn");
  });

  it("exports uploadAvatarServerFn", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("export const uploadAvatarServerFn");
  });

  it("uses inputValidator with UpdateIntegrationSettingsInputSchema", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("UpdateIntegrationSettingsInputSchema");
    expect(source).toContain(".inputValidator");
  });

  it("uses tenantFunctionMiddleware for integration settings", () => {
    const source = readServerFnSource("settings.ts");
    expect(source).toContain("tenantFunctionMiddleware");
  });
});

describe("settings-data source contracts", () => {
  it("exports fetchIntegrationSettings function", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("export async function fetchIntegrationSettings");
  });

  it("exports updateIntegrationSettings function", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("export async function updateIntegrationSettings");
  });

  it("exports uploadAvatarToStorage function", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("export async function uploadAvatarToStorage");
  });

  it("reads integration columns from profiles table", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("integration_webhook_url");
    expect(source).toContain("integration_webhook_enabled");
    expect(source).toContain("integration_api_key");
    expect(source).toContain("profiles");
  });

  it("reads avatar_url from profiles table", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain("avatar_url");
    expect(source).toContain("profiles");
  });

  it("fetches email from users table", () => {
    const source = readServerDataSource("settings-data.ts");
    expect(source).toContain('from("users")');
    expect(source).toContain("email");
  });
});
