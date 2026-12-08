import { describe, it, expect, vi, beforeEach, type Mock } from "vite-plus/test";
import {
  listAppointments,
  getAppointment,
  createAppointment,
  cancelAppointment,
  rescheduleAppointment,
  checkInAppointment,
  getProviderSlots,
  AppointmentApiError,
  type Appointment,
  type AppointmentListResponse,
  type AvailabilityResponse,
} from "../appointment-api";

// API_BASE is resolved at import time; clear any EXPO_PUBLIC_API_URL leaked from
// a local .env (Nx loads it into tasks) so these assertions exercise the default.
vi.hoisted(() => {
  delete process.env.EXPO_PUBLIC_API_URL;
});

vi.mock("../auth/token", () => ({
  buildAuthHeaders: vi.fn(() => Promise.resolve({ Authorization: "Bearer test-token" })),
}));

const baseAppointment: Appointment = {
  id: "appt-1",
  tenant_id: "tenant-1",
  patient_id: "patient-1",
  provider_id: "provider-1",
  scheduled_at: "2025-01-01T09:00:00Z",
  duration_minutes: 30,
  ends_at: "2025-01-01T09:30:00Z",
  status: "scheduled",
  reason: "checkup",
  notes: null,
  is_recurring: false,
  series_id: null,
  checked_in_at: null,
  department_id: null,
  created_at: "2025-01-01T08:00:00Z",
  updated_at: "2025-01-01T08:00:00Z",
  created_by: "user-1",
  updated_by: "user-1",
};

const headers = { "Content-Type": "application/json", Authorization: "Bearer test-token" };

function mockOkResponse<T>(body: T, status = 200): Response {
  return {
    ok: true,
    status,
    statusText: "OK",
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response;
}

function mockErrResponse(status: number, body?: { message?: string; code?: string }): Response {
  return {
    ok: false,
    status,
    statusText: status === 404 ? "Not Found" : status === 409 ? "Conflict" : "Error",
    json: () => Promise.resolve(body ?? {}),
    text: () => Promise.resolve(JSON.stringify(body ?? {})),
  } as Response;
}

describe("appointment-api", () => {
  let fetchMock: Mock;

  beforeEach(() => {
    vi.resetAllMocks();
    fetchMock = vi.fn();
    global.fetch = fetchMock;
  });

  describe("listAppointments", () => {
    it("returns parsed AppointmentListResponse on success", async () => {
      const response: AppointmentListResponse = {
        data: [baseAppointment],
        total: 1,
        page: 1,
        limit: 10,
        total_pages: 1,
      };
      fetchMock.mockResolvedValueOnce(mockOkResponse(response));

      const result = await listAppointments();

      expect(result).toEqual(response);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:4000/appointments",
        expect.objectContaining({ method: "GET", headers }),
      );
    });

    it("throws AppointmentApiError with correct message on error", async () => {
      fetchMock.mockResolvedValue(
        mockErrResponse(500, { message: "Server Error", code: "INTERNAL" }),
      );

      await expect(listAppointments()).rejects.toThrow(AppointmentApiError);
      await expect(listAppointments()).rejects.toThrow("Server Error");
    });
  });

  describe("getAppointment", () => {
    it("returns parsed Appointment on success", async () => {
      fetchMock.mockResolvedValueOnce(mockOkResponse(baseAppointment));

      const result = await getAppointment("appt-1");

      expect(result).toEqual(baseAppointment);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:4000/appointments/appt-1",
        expect.objectContaining({ method: "GET", headers }),
      );
    });

    it("throws with NotFound message on 404", async () => {
      fetchMock.mockResolvedValueOnce(
        mockErrResponse(404, { message: "NotFound", code: "NOT_FOUND" }),
      );

      await expect(getAppointment("missing")).rejects.toThrow("NotFound");
    });
  });

  describe("createAppointment", () => {
    it("POSTs with correct body and returns Appointment on success", async () => {
      fetchMock.mockResolvedValueOnce(mockOkResponse(baseAppointment));

      const result = await createAppointment({
        patientId: "patient-1",
        providerId: "provider-1",
        scheduledAt: "2025-01-01T09:00:00Z",
        durationMinutes: 30,
        reason: "checkup",
      });

      expect(result).toEqual(baseAppointment);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:4000/appointments",
        expect.objectContaining({
          method: "POST",
          headers,
          body: JSON.stringify({
            patient_id: "patient-1",
            provider_id: "provider-1",
            scheduled_at: "2025-01-01T09:00:00Z",
            duration_minutes: 30,
            reason: "checkup",
          }),
        }),
      );
    });

    it("throws with correct code on AlreadyExists (409)", async () => {
      fetchMock.mockResolvedValue(
        mockErrResponse(409, { message: "Already exists", code: "ALREADY_EXISTS" }),
      );

      await expect(
        createAppointment({
          patientId: "patient-1",
          providerId: "provider-1",
          scheduledAt: "2025-01-01T09:00:00Z",
          durationMinutes: 30,
        }),
      ).rejects.toThrow("Already exists");

      try {
        await createAppointment({
          patientId: "patient-1",
          providerId: "provider-1",
          scheduledAt: "2025-01-01T09:00:00Z",
          durationMinutes: 30,
        });
      } catch (err) {
        expect(err).toBeInstanceOf(AppointmentApiError);
        expect((err as AppointmentApiError).code).toBe("ALREADY_EXISTS");
        expect((err as AppointmentApiError).statusCode).toBe(409);
      }
    });
  });

  describe("cancelAppointment", () => {
    it("returns void on success", async () => {
      fetchMock.mockResolvedValueOnce(mockOkResponse({}));

      await expect(cancelAppointment("appt-1")).resolves.toBeUndefined();
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:4000/appointments/appt-1",
        expect.objectContaining({ method: "DELETE", headers }),
      );
    });

    it("throws AppointmentApiError on error", async () => {
      fetchMock.mockResolvedValue(
        mockErrResponse(400, { message: "Cannot cancel", code: "INVALID_STATE" }),
      );

      await expect(cancelAppointment("appt-1")).rejects.toThrow(AppointmentApiError);
      await expect(cancelAppointment("appt-1")).rejects.toThrow("Cannot cancel");
    });
  });

  describe("rescheduleAppointment", () => {
    it("PATCHes with correct body and returns Appointment on success", async () => {
      fetchMock.mockResolvedValueOnce(mockOkResponse(baseAppointment));

      const result = await rescheduleAppointment("appt-1", {
        scheduledAt: "2025-01-02T10:00:00Z",
        providerId: "provider-2",
        durationMinutes: 45,
        reason: "updated reason",
      });

      expect(result).toEqual(baseAppointment);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:4000/appointments/appt-1",
        expect.objectContaining({
          method: "PATCH",
          headers,
          body: JSON.stringify({
            scheduled_at: "2025-01-02T10:00:00Z",
            provider_id: "provider-2",
            duration_minutes: 45,
            reason: "updated reason",
          }),
        }),
      );
    });
  });

  describe("checkInAppointment", () => {
    it("POSTs and returns Appointment on success", async () => {
      fetchMock.mockResolvedValueOnce(mockOkResponse(baseAppointment));

      const result = await checkInAppointment("appt-1");

      expect(result).toEqual(baseAppointment);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:4000/appointments/appt-1/check-in",
        expect.objectContaining({ method: "POST", headers, body: JSON.stringify({}) }),
      );
    });
  });

  describe("getProviderSlots", () => {
    it("GETs with query params and returns AvailabilityResponse on success", async () => {
      const response: AvailabilityResponse = {
        provider_id: "provider-1",
        date: "2025-01-01",
        slots: [{ start_time: "09:00", end_time: "09:30", is_available: true }],
        working_hours: { start: "09:00", end: "17:00" },
      };
      fetchMock.mockResolvedValueOnce(mockOkResponse(response));

      const result = await getProviderSlots("provider-1", "2025-01-01");

      expect(result).toEqual(response);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:4000/availability/providers?id=provider-1&date=2025-01-01",
        expect.objectContaining({ method: "GET", headers }),
      );
    });
  });
});
