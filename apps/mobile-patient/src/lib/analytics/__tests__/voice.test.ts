import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { voiceAnalytics } from "../voice";

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("VoiceAnalytics", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockResolvedValue({ ok: true });
  });

  describe("trackSessionStart", () => {
    it("should send started event", () => {
      voiceAnalytics.trackSessionStart("en");

      expect(mockFetch).toHaveBeenCalledWith(
        "/api/analytics/voice",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: expect.stringContaining('"eventType":"started"'),
        }),
      );
    });

    it("should include language in event", () => {
      voiceAnalytics.trackSessionStart("hi");

      expect(mockFetch).toHaveBeenCalledWith(
        "/api/analytics/voice",
        expect.objectContaining({
          body: expect.stringContaining('"language":"hi"'),
        }),
      );
    });
  });

  describe("trackSessionEnd", () => {
    it("should send ended event with outcome", () => {
      voiceAnalytics.trackSessionStart("en");
      voiceAnalytics.trackSessionEnd(30000, "success");

      expect(mockFetch).toHaveBeenCalledWith(
        "/api/analytics/voice",
        expect.objectContaining({
          body: expect.stringContaining('"eventType":"ended"'),
        }),
      );
    });

    it("should not throw if session not started", () => {
      expect(() => {
        voiceAnalytics.trackSessionEnd(30000, "success");
      }).not.toThrow();
    });
  });

  describe("trackEscalation", () => {
    it("should send escalated event with reason", () => {
      voiceAnalytics.trackSessionStart("en");
      voiceAnalytics.trackEscalation("p0_emergency");

      expect(mockFetch).toHaveBeenCalledWith(
        "/api/analytics/voice",
        expect.objectContaining({
          body: expect.stringContaining('"eventType":"escalated"'),
        }),
      );
    });
  });

  describe("trackBookingConfirmed", () => {
    it("should send booking_confirmed event", () => {
      voiceAnalytics.trackSessionStart("en");
      voiceAnalytics.trackBookingConfirmed();

      expect(mockFetch).toHaveBeenCalledWith(
        "/api/analytics/voice",
        expect.objectContaining({
          body: expect.stringContaining('"eventType":"booking_confirmed"'),
        }),
      );
    });
  });

  describe("trackError", () => {
    it("should send error event with type", () => {
      voiceAnalytics.trackSessionStart("en");
      voiceAnalytics.trackError("CONNECTION_FAILED", "Connection timeout");

      expect(mockFetch).toHaveBeenCalledWith(
        "/api/analytics/voice",
        expect.objectContaining({
          body: expect.stringContaining('"errorType":"CONNECTION_FAILED"'),
        }),
      );
    });
  });

  describe("error handling", () => {
    it("should fail silently on fetch error", async () => {
      mockFetch.mockRejectedValue(new Error("Network error"));

      expect(() => {
        voiceAnalytics.trackSessionStart("en");
      }).not.toThrow();
    });
  });
});
