import { describe, it, expect, vi, beforeEach, afterEach } from "vite-plus/test";
import { parseMobileError, MobileApiError } from "../error-parser";
import { vitalsListSchema, labResultsListSchema, timelineListSchema } from "../schemas";

describe("parseMobileError", () => {
  it("parses unified envelope", () => {
    const err = {
      error: { code: "INVALID_ARGUMENT", message: "bad", retryable: false, correlation_id: "c1" },
    };
    const parsed = parseMobileError(err);
    expect(parsed.code).toBe("INVALID_ARGUMENT");
    expect(parsed.retryable).toBe(false);
    expect(parsed.correlationId).toBe("c1");
  });

  it("parses legacy Encore shape", () => {
    const err = { code: "PermissionDenied", message: "no access" };
    const parsed = parseMobileError(err);
    expect(parsed.code).toBe("PermissionDenied");
    expect(parsed.retryable).toBe(false);
  });

  it("parses legacy agent shape", () => {
    const err = { error: "agent failed", message: "details" };
    const parsed = parseMobileError(err);
    expect(parsed.code).toBe("AGENT_ERROR");
    expect(parsed.message).toBe("details");
  });

  it("handles unknown errors", () => {
    const parsed = parseMobileError("random string");
    expect(parsed.code).toBe("UNKNOWN");
    expect(parsed.retryable).toBe(false);
  });

  it("MobileApiError carries retryable", () => {
    const e = new MobileApiError({ code: "TIMEOUT", message: "timeout", retryable: true });
    expect(e.retryable).toBe(true);
    expect(e.code).toBe("TIMEOUT");
  });
});

describe("vitalsListSchema", () => {
  it("parses valid vitals response", () => {
    const raw = {
      data: [
        {
          id: "v1",
          patient_id: "p1",
          recorded_at: "2024-01-01T00:00:00Z",
          temperature_c: 37.0,
          pulse_bpm: 72,
          systolic_bp: 120,
          diastolic_bp: 80,
          oxygen_saturation_pct: 98,
          respiratory_rate_bpm: 16,
          notes: null,
          created_by: "u1",
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T00:00:00Z",
        },
      ],
    };
    const parsed = vitalsListSchema.safeParse(raw);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.data[0].temperature_c).toBe(37.0);
    }
  });

  it("rejects malformed vital (missing required id)", () => {
    const raw = { data: [{ patient_id: "p1", recorded_at: "2024-01-01T00:00:00Z" }] };
    const parsed = vitalsListSchema.safeParse(raw);
    expect(parsed.success).toBe(false);
  });
});

describe("labResultsListSchema", () => {
  it("parses valid lab results", () => {
    const raw = {
      data: [
        {
          id: "l1",
          patient_id: "p1",
          resulted_at: "2024-01-01T00:00:00Z",
          test_name: "CBC",
          status: "completed",
          result_value: "12.5",
          reference_range: "11-15",
          reference_range_min: 11,
          reference_range_max: 15,
          unit: "g/dL",
          interpretation: null,
          notes: null,
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T00:00:00Z",
        },
      ],
    };
    const parsed = labResultsListSchema.safeParse(raw);
    expect(parsed.success).toBe(true);
  });
});

describe("timelineListSchema", () => {
  it("parses valid timeline", () => {
    const raw = {
      data: [
        {
          kind: "vital",
          occurred_at: "2024-01-01T00:00:00Z",
          title: "Vital recorded",
          subtitle: null,
          entity_id: "v1",
        },
      ],
    };
    const parsed = timelineListSchema.safeParse(raw);
    expect(parsed.success).toBe(true);
  });
});
