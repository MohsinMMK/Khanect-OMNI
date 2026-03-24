import { describe, expect, it } from "vitest";

import {
  ScheduleApiError,
  toScheduleApiError,
} from "@/features/schedule/lib/scheduleApi";

describe("ScheduleApiError", () => {
  it("constructs with all fields", () => {
    const err = new ScheduleApiError({
      status: 409,
      code: "APPOINTMENT_CONFLICT",
      message: "Time slot taken",
      details: { existing: "apt-1" },
    });

    expect(err.name).toBe("ScheduleApiError");
    expect(err.status).toBe(409);
    expect(err.code).toBe("APPOINTMENT_CONFLICT");
    expect(err.message).toBe("Time slot taken");
    expect(err.details).toEqual({ existing: "apt-1" });
  });

  it("is an instance of Error", () => {
    const err = new ScheduleApiError({
      status: 500,
      code: "INTERNAL",
      message: "fail",
    });
    expect(err).toBeInstanceOf(Error);
  });
});

describe("toScheduleApiError", () => {
  it("passes through existing ScheduleApiError", () => {
    const original = new ScheduleApiError({
      status: 400,
      code: "BAD_REQUEST",
      message: "invalid",
    });
    expect(toScheduleApiError(original)).toBe(original);
  });

  it("extracts status from tRPC error shape (data.httpStatus)", () => {
    const tRPCError = {
      data: { httpStatus: 404, code: "NOT_FOUND" },
      message: "Appointment not found",
    };
    const result = toScheduleApiError(tRPCError);
    expect(result.status).toBe(404);
    expect(result.code).toBe("NOT_FOUND");
    expect(result.message).toBe("Appointment not found");
  });

  it("extracts status from tRPC shape.data path", () => {
    const tRPCError = {
      shape: { data: { httpStatus: 403, code: "FORBIDDEN" } },
      message: "Not allowed",
    };
    const result = toScheduleApiError(tRPCError);
    expect(result.status).toBe(403);
    expect(result.code).toBe("FORBIDDEN");
  });

  it("maps 409 status to APPOINTMENT_CONFLICT code", () => {
    const conflictError = {
      data: { httpStatus: 409, code: "CONFLICT" },
      message: "conflict",
    };
    const result = toScheduleApiError(conflictError);
    expect(result.code).toBe("APPOINTMENT_CONFLICT");
  });

  it("falls back to 500 and INTERNAL_SERVER_ERROR for unknown errors", () => {
    const result = toScheduleApiError("something broke");
    expect(result.status).toBe(500);
    expect(result.code).toBe("INTERNAL_SERVER_ERROR");
    expect(result.message).toBe("Schedule request failed");
  });

  it("uses Error.message for standard errors", () => {
    const result = toScheduleApiError(new Error("connection timeout"));
    expect(result.message).toBe("connection timeout");
  });
});
