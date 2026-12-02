import { describe, it, expect } from "vite-plus/test";
import * as v from "valibot";
import {
  UpdatePlatformHospitalInputSchema,
  ToggleHospitalStatusInputSchema,
  CreatePlatformHospitalUserInputSchema,
  PLATFORM_INVITE_ROLES,
  PlatformOverviewStatsSchema,
} from "../platform";

describe("platform server function input validators", () => {
  describe("updatePlatformHospitalServerFn / UpdatePlatformHospitalInputSchema", () => {
    it("accepts valid update input", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        name: "Apollo Hospital",
        slug: "apollo-hyderabad",
        planType: "enterprise",
      };
      expect(() => v.parse(UpdatePlatformHospitalInputSchema, input)).not.toThrow();
    });

    it("rejects empty name", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        name: "",
        slug: "apollo-hyderabad",
        planType: "enterprise",
      };
      expect(() => v.parse(UpdatePlatformHospitalInputSchema, input)).toThrow();
    });

    it("rejects empty slug", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        name: "Apollo Hospital",
        slug: "",
        planType: "enterprise",
      };
      expect(() => v.parse(UpdatePlatformHospitalInputSchema, input)).toThrow();
    });

    it("rejects empty planType", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        name: "Apollo Hospital",
        slug: "apollo-hyderabad",
        planType: "",
      };
      expect(() => v.parse(UpdatePlatformHospitalInputSchema, input)).toThrow();
    });

    it("rejects invalid uuid", () => {
      const input = {
        id: "not-a-uuid",
        name: "Apollo Hospital",
        slug: "apollo-hyderabad",
        planType: "enterprise",
      };
      expect(() => v.parse(UpdatePlatformHospitalInputSchema, input)).toThrow();
    });

    it("rejects name over 200 chars", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        name: "a".repeat(201),
        slug: "apollo-hyderabad",
        planType: "enterprise",
      };
      expect(() => v.parse(UpdatePlatformHospitalInputSchema, input)).toThrow();
    });
  });

  describe("toggleHospitalStatusServerFn / ToggleHospitalStatusInputSchema", () => {
    it("accepts valid uuid", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
      };
      expect(() => v.parse(ToggleHospitalStatusInputSchema, input)).not.toThrow();
    });

    it("rejects invalid uuid", () => {
      const input = {
        id: "not-a-uuid",
      };
      expect(() => v.parse(ToggleHospitalStatusInputSchema, input)).toThrow();
    });

    it("rejects missing id", () => {
      const input = {};
      expect(() => v.parse(ToggleHospitalStatusInputSchema, input)).toThrow();
    });
  });

  describe("createPlatformHospitalUserServerFn / CreatePlatformHospitalUserInputSchema", () => {
    const validInput = {
      tenantId: "00000000-0000-0000-0000-000000000001",
      email: "asha.rao@hospital.in",
      fullName: "Dr. Asha Rao",
      role: "doctor",
    };

    it("accepts valid hospital invite input", () => {
      expect(() => v.parse(CreatePlatformHospitalUserInputSchema, validInput)).not.toThrow();
    });

    it("rejects invalid tenant id", () => {
      expect(() =>
        v.parse(CreatePlatformHospitalUserInputSchema, {
          ...validInput,
          tenantId: "not-a-uuid",
        }),
      ).toThrow();
    });

    it("rejects invalid email", () => {
      expect(() =>
        v.parse(CreatePlatformHospitalUserInputSchema, {
          ...validInput,
          email: "not-email",
        }),
      ).toThrow();
    });

    it("rejects empty full name", () => {
      expect(() =>
        v.parse(CreatePlatformHospitalUserInputSchema, {
          ...validInput,
          fullName: " ",
        }),
      ).toThrow();
    });

    it("rejects empty role", () => {
      expect(() =>
        v.parse(CreatePlatformHospitalUserInputSchema, {
          ...validInput,
          role: " ",
        }),
      ).toThrow();
    });

    it.each(PLATFORM_INVITE_ROLES)("accepts the offered role %s", (role) => {
      expect(v.parse(CreatePlatformHospitalUserInputSchema, { ...validInput, role }).role).toBe(role);
    });

    it.each(["super_admin", "tenant_admin", "patient", "Admin", " admin ", "anything-else"])(
      "rejects the role %j",
      (role) => {
        expect(() =>
          v.parse(CreatePlatformHospitalUserInputSchema, { ...validInput, role }),
        ).toThrow();
      },
    );
  });

  describe("PlatformOverviewStatsSchema", () => {
    const validStats = {
      totalHospitals: 10,
      activeHospitals: 8,
      totalUsers: 120,
      newThisMonth: 2,
      inactiveHospitals: 2,
      recentAuditFailures: 0,
      recentAuditDenials: 1,
      recentAuditEvents: 45,
    };

    it("accepts valid overview stats", () => {
      expect(() => v.parse(PlatformOverviewStatsSchema, validStats)).not.toThrow();
    });

    it("rejects missing health fields", () => {
      const { inactiveHospitals: _inactiveHospitals, ...rest } = validStats;
      void _inactiveHospitals;
      expect(() => v.parse(PlatformOverviewStatsSchema, rest)).toThrow();
    });

    it("rejects string values for numeric fields", () => {
      expect(() =>
        v.parse(PlatformOverviewStatsSchema, { ...validStats, totalHospitals: "10" }),
      ).toThrow();
    });

    it("accepts zero values for all fields", () => {
      const zeroStats = {
        totalHospitals: 0,
        activeHospitals: 0,
        totalUsers: 0,
        newThisMonth: 0,
        inactiveHospitals: 0,
        recentAuditFailures: 0,
        recentAuditDenials: 0,
        recentAuditEvents: 0,
      };
      expect(() => v.parse(PlatformOverviewStatsSchema, zeroStats)).not.toThrow();
    });
  });
});
