import { describe, expect, it } from "vite-plus/test";
import {
  mobileTaskGetInputSchema,
  mobileTaskUpdateInputSchema,
  mobilePatientCreateInputSchema,
  scheduleEventCreateInputSchema,
} from "./schemas.js";

describe("api-client schemas", () => {
  describe("mobileTaskGetInputSchema", () => {
    it("accepts a valid UUID", () => {
      const result = mobileTaskGetInputSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
      });
      expect(result.success).toBe(true);
    });

    it("rejects an invalid UUID", () => {
      const result = mobileTaskGetInputSchema.safeParse({
        id: "not-a-uuid",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("mobilePatientCreateInputSchema", () => {
    it("accepts a valid patient", () => {
      const result = mobilePatientCreateInputSchema.safeParse({
        first_name: "John",
        last_name: "Doe",
        gender: "male",
        phone: "+91-9876543210",
      });
      expect(result.success).toBe(true);
    });

    it("rejects missing required fields", () => {
      const result = mobilePatientCreateInputSchema.safeParse({
        first_name: "",
        last_name: "Doe",
        gender: "male",
        phone: "+91-9876543210",
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid email", () => {
      const result = mobilePatientCreateInputSchema.safeParse({
        first_name: "John",
        last_name: "Doe",
        gender: "male",
        phone: "+91-9876543210",
        email: "not-an-email",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("mobileTaskUpdateInputSchema", () => {
    it("accepts a partial task update", () => {
      const result = mobileTaskUpdateInputSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "completed",
        priority: "high",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid task status", () => {
      const result = mobileTaskUpdateInputSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "archived",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("scheduleEventCreateInputSchema", () => {
    it("accepts a valid schedule event", () => {
      const result = scheduleEventCreateInputSchema.safeParse({
        provider_id: "550e8400-e29b-41d4-a716-446655440000",
        scheduled_at: "2026-04-22T10:00:00Z",
        duration_minutes: 30,
      });
      expect(result.success).toBe(true);
    });

    it("rejects duration under 5 minutes", () => {
      const result = scheduleEventCreateInputSchema.safeParse({
        provider_id: "550e8400-e29b-41d4-a716-446655440000",
        scheduled_at: "2026-04-22T10:00:00Z",
        duration_minutes: 3,
      });
      expect(result.success).toBe(false);
    });
  });
});
