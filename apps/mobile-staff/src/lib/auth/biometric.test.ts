/**
 * Biometric Authentication Tests
 *
 * Tests for staff biometric credential enrollment, authentication,
 * and revocation using mocked Expo native modules.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

// Mock expo modules
vi.mock("expo-secure-store", () => ({
  setItemAsync: vi.fn(() => Promise.resolve()),
  getItemAsync: vi.fn(() => Promise.resolve(null)),
  deleteItemAsync: vi.fn(() => Promise.resolve()),
}));

vi.mock("expo-local-authentication", () => ({
  hasHardwareAsync: vi.fn(),
  isEnrolledAsync: vi.fn(),
  authenticateAsync: vi.fn(),
}));

vi.mock("expo-crypto", () => ({
  CryptoDigestAlgorithm: { SHA256: "SHA-256" },
  digestStringAsync: vi.fn(),
}));

vi.mock("expo-device", () => ({
  deviceId: "test-device-id",
}));

vi.mock("./token-storage", () => ({
  getStoredTokens: vi.fn(),
}));

import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import * as Crypto from "expo-crypto";
import { getStoredTokens } from "./token-storage";
import {
  enrollBiometricCredential,
  authenticateWithBiometric,
  revokeBiometricCredential,
  isBiometricEnrolled,
  BiometricError,
} from "./biometric";

describe("Biometric Authentication", () => {
  const mockSession = {
    accessToken: "test-access-token",
    refreshToken: "test-refresh-token",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  // ───────────────────────────────────────────────────────────
  // enrollBiometricCredential
  // ───────────────────────────────────────────────────────────
  describe("enrollBiometricCredential", () => {
    it("should enroll successfully when hardware and biometric are available", async () => {
      (LocalAuthentication.hasHardwareAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
      });
      (Crypto.digestStringAsync as ReturnType<typeof vi.fn>).mockResolvedValue("mock-hash-123");
      (SecureStore.setItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(undefined);

      const result = await enrollBiometricCredential(mockSession);

      expect(result).toBe(true);
      expect(Crypto.digestStringAsync).toHaveBeenCalledWith(
        "SHA-256",
        mockSession.refreshToken + "test-device-id",
      );
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        "biometric.device_token",
        "mock-hash-123",
        { requireAuthentication: true },
      );
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        "biometric.device_meta",
        expect.stringContaining("test-device-id"),
      );
    });

    it("should throw NO_HARDWARE when device lacks biometric hardware", async () => {
      (LocalAuthentication.hasHardwareAsync as ReturnType<typeof vi.fn>).mockResolvedValue(false);

      await expect(enrollBiometricCredential(mockSession)).rejects.toThrow(
        new BiometricError("Device does not support biometric authentication", "NO_HARDWARE"),
      );
    });

    it("should throw NOT_ENROLLED when no biometric credentials are enrolled", async () => {
      (LocalAuthentication.hasHardwareAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(false);

      await expect(enrollBiometricCredential(mockSession)).rejects.toThrow(
        new BiometricError("No biometric credentials enrolled on this device", "NOT_ENROLLED"),
      );
    });

    it("should throw AUTH_CANCELLED when user cancels biometric prompt", async () => {
      (LocalAuthentication.hasHardwareAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: false,
      });

      await expect(enrollBiometricCredential(mockSession)).rejects.toThrow(
        new BiometricError("Biometric authentication cancelled", "AUTH_CANCELLED"),
      );
    });

    it("should throw HASH_FAILED when crypto digest fails", async () => {
      (LocalAuthentication.hasHardwareAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
      });
      (Crypto.digestStringAsync as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error("Crypto error"),
      );

      await expect(enrollBiometricCredential(mockSession)).rejects.toThrow(
        new BiometricError("Failed to generate device token hash", "HASH_FAILED"),
      );
    });

    it("should throw STORE_FAILED when SecureStore fails", async () => {
      (LocalAuthentication.hasHardwareAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
      });
      (Crypto.digestStringAsync as ReturnType<typeof vi.fn>).mockResolvedValue("mock-hash");
      (SecureStore.setItemAsync as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error("Storage full"),
      );

      await expect(enrollBiometricCredential(mockSession)).rejects.toThrow(
        new BiometricError("Failed to store biometric device token", "STORE_FAILED"),
      );
    });

    it("should roll back token storage when meta storage fails", async () => {
      (LocalAuthentication.hasHardwareAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
      });
      (Crypto.digestStringAsync as ReturnType<typeof vi.fn>).mockResolvedValue("mock-hash");
      (SecureStore.setItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce(undefined) // token succeeds
        .mockRejectedValueOnce(new Error("Meta fail")); // meta fails

      await expect(enrollBiometricCredential(mockSession)).rejects.toThrow(
        new BiometricError("Failed to store biometric metadata", "STORE_FAILED"),
      );
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("biometric.device_token");
    });
  });

  // ───────────────────────────────────────────────────────────
  // authenticateWithBiometric
  // ───────────────────────────────────────────────────────────
  describe("authenticateWithBiometric", () => {
    it("should return session tokens on successful authentication", async () => {
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce("stored-hash") // isBiometricEnrolled check
        .mockResolvedValueOnce("stored-hash") // device token
        .mockResolvedValueOnce(JSON.stringify({ deviceId: "test-device-id" })); // meta
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
      });
      (getStoredTokens as ReturnType<typeof vi.fn>).mockResolvedValue({
        accessToken: "test-access-token",
        refreshToken: "test-refresh-token",
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
      });
      (Crypto.digestStringAsync as ReturnType<typeof vi.fn>).mockResolvedValue("stored-hash");

      const result = await authenticateWithBiometric();

      expect(result).toEqual({
        accessToken: "test-access-token",
        refreshToken: "test-refresh-token",
      });
    });

    it("should return null when biometric is not enrolled", async () => {
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(false);
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
    });

    it("should revoke credential and return null when device enrollment is lost", async () => {
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(false);
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue("stored-hash");

      const result = await authenticateWithBiometric();

      expect(result).toBeNull();
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("biometric.device_token");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("biometric.device_meta");
    });

    it("should return null when user cancels biometric prompt", async () => {
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue("stored-hash");
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: false,
      });

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
    });

    it("should return null when hash does not match", async () => {
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce("old-hash")
        .mockResolvedValueOnce(JSON.stringify({ deviceId: "test-device-id" }));
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
      });
      (getStoredTokens as ReturnType<typeof vi.fn>).mockResolvedValue({
        accessToken: "test-access-token",
        refreshToken: "test-refresh-token",
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
      });
      (Crypto.digestStringAsync as ReturnType<typeof vi.fn>).mockResolvedValue("new-hash");

      const result = await authenticateWithBiometric();

      expect(result).toBeNull();
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("biometric.device_token");
    });

    it("should return null when no stored tokens exist", async () => {
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce("stored-hash")
        .mockResolvedValueOnce(JSON.stringify({ deviceId: "test-device-id" }));
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
      });
      (getStoredTokens as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await authenticateWithBiometric();

      expect(result).toBeNull();
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("biometric.device_token");
    });

    it("should return null when SecureStore throws on getItem", async () => {
      (LocalAuthentication.isEnrolledAsync as ReturnType<typeof vi.fn>).mockResolvedValue(true);
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error("Auth failed"),
      );
      (LocalAuthentication.authenticateAsync as ReturnType<typeof vi.fn>).mockResolvedValue({
        success: true,
      });

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
    });
  });

  // ───────────────────────────────────────────────────────────
  // revokeBiometricCredential
  // ───────────────────────────────────────────────────────────
  describe("revokeBiometricCredential", () => {
    it("should delete all biometric keys", async () => {
      await revokeBiometricCredential();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("biometric.device_token");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("biometric.device_meta");
    });

    it("should not throw when keys do not exist", async () => {
      (SecureStore.deleteItemAsync as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error("Not found"),
      );

      await expect(revokeBiometricCredential()).resolves.toBeUndefined();
    });
  });

  // ───────────────────────────────────────────────────────────
  // isBiometricEnrolled
  // ───────────────────────────────────────────────────────────
  describe("isBiometricEnrolled", () => {
    it("should return true when token key exists", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue("some-token");

      const result = await isBiometricEnrolled();
      expect(result).toBe(true);
    });

    it("should return false when token key is missing", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await isBiometricEnrolled();
      expect(result).toBe(false);
    });

    it("should return false when SecureStore throws", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error("Auth required"),
      );

      const result = await isBiometricEnrolled();
      expect(result).toBe(false);
    });
  });
});
