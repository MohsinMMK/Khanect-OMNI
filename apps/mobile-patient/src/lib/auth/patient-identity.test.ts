import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("../supabase", () => ({ supabase: { auth: {} } }));
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));
vi.mock("expo-secure-store", () => ({}));

import { resolvePatientRecordId, resolveSessionPatientId } from "./patient-identity";

function makeJwt(payload: Record<string, unknown>): string {
  return `eyJhbGciOiJub25lIn0.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.sig`;
}

describe("resolvePatientRecordId", () => {
  it("reads patient_id / patientId from app_metadata", () => {
    expect(resolvePatientRecordId({ app_metadata: { patient_id: "patient-42" } } as never)).toBe(
      "patient-42",
    );
    expect(resolvePatientRecordId({ app_metadata: { patientId: " patient-43 " } } as never)).toBe(
      "patient-43",
    );
  });

  it("never trusts user-editable user_metadata", () => {
    expect(
      resolvePatientRecordId({
        app_metadata: {},
        user_metadata: { patient_id: "someone-else" },
      } as never),
    ).toBeNull();
  });

  it("returns null without a user", () => {
    expect(resolvePatientRecordId(null)).toBeNull();
    expect(resolvePatientRecordId(undefined)).toBeNull();
  });
});

describe("resolveSessionPatientId", () => {
  it("prefers the trusted access-token claim", () => {
    const session = {
      access_token: makeJwt({ app_metadata: { patient_id: "from-jwt" } }),
      user: { app_metadata: { patient_id: "from-user" } },
    };
    expect(resolveSessionPatientId(session as never)).toBe("from-jwt");
  });

  it("falls back to the user app_metadata", () => {
    const session = {
      access_token: makeJwt({ sub: "u1" }),
      user: { app_metadata: { patient_id: "from-user" } },
    };
    expect(resolveSessionPatientId(session as never)).toBe("from-user");
  });

  it("ignores user_metadata in both the token and the user object", () => {
    const session = {
      access_token: makeJwt({ user_metadata: { patient_id: "attacker" } }),
      user: { app_metadata: {}, user_metadata: { patient_id: "attacker" } },
    };
    expect(resolveSessionPatientId(session as never)).toBeNull();
  });

  it("returns null without a session", () => {
    expect(resolveSessionPatientId(null)).toBeNull();
  });
});
