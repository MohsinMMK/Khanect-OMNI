/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LoginScreen from "../login";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  push: vi.fn(),
  signInWithPassword: vi.fn(),
  showToast: vi.fn(),
  successHaptic: vi.fn(),
  errorHaptic: vi.fn(),
  checkAvailability: vi.fn(),
  authenticate: vi.fn(),
}));

const biometricState = vi.hoisted(() => ({
  isEnrolled: false,
  biometricEnabled: false,
  biometricConsentGiven: false,
}));

vi.mock("expo-router", () => ({
  useRouter: () => ({
    replace: mocks.replace,
    push: mocks.push,
  }),
}));

vi.mock("../../lib/supabase", () => ({
  supabase: {
    auth: {
      signInWithPassword: mocks.signInWithPassword,
    },
  },
}));

vi.mock("../../hooks/useBiometricAuth", () => ({
  useBiometricAuth: () => ({
    isAvailable: true,
    biometricType: null,
    isEnrolled: biometricState.isEnrolled,
    checkAvailability: mocks.checkAvailability,
    authenticate: mocks.authenticate,
    enroll: vi.fn(),
    revoke: vi.fn(),
  }),
}));

vi.mock("../../stores/authStore", () => ({
  useAuthStore: () => ({
    biometricEnabled: biometricState.biometricEnabled,
    biometricConsentGiven: biometricState.biometricConsentGiven,
  }),
}));

vi.mock("../../components/feedback/Toast", () => ({
  useToast: () => ({
    showToast: mocks.showToast,
  }),
}));

vi.mock("../../hooks/useHaptics", () => ({
  useHaptics: () => ({
    success: mocks.successHaptic,
    error: mocks.errorHaptic,
    light: vi.fn(),
    medium: vi.fn(),
    heavy: vi.fn(),
    warning: vi.fn(),
  }),
}));

vi.mock("phosphor-react-native", () => ({
  Envelope: () => null,
  Lock: () => null,
  Fingerprint: () => null,
}));

vi.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("../../components/animations", () => ({
  FadeIn: ({ children }: { children: React.ReactNode }) => children,
}));

describe("LoginScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    biometricState.isEnrolled = false;
    biometricState.biometricEnabled = false;
    biometricState.biometricConsentGiven = false;
  });

  it("renders email input, password input, and sign in button", () => {
    render(<LoginScreen />);

    expect(screen.getByLabelText("Email address")).toBeTruthy();
    expect(screen.getByLabelText("Password")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
  });

  it("shows validation error when fields are empty", () => {
    render(<LoginScreen />);

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByText("Please fill in all fields")).toBeTruthy();
    expect(mocks.errorHaptic).toHaveBeenCalledTimes(1);
  });

  it("calls signInWithPassword and navigates on successful login", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null });
    render(<LoginScreen />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(mocks.signInWithPassword).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith("/");
    });

    expect(mocks.successHaptic).toHaveBeenCalledTimes(1);
    expect(mocks.showToast).toHaveBeenCalledWith("Welcome back!", "success");
  });

  it("shows error toast on invalid credentials", async () => {
    const authError = { message: "Invalid login credentials" };
    mocks.signInWithPassword.mockResolvedValue({ error: authError });
    render(<LoginScreen />);

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrongpassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(screen.getByText("Invalid login credentials")).toBeTruthy();
    });

    expect(mocks.errorHaptic).toHaveBeenCalledTimes(1);
    expect(mocks.showToast).toHaveBeenCalledWith("Invalid login credentials", "error");
  });

  it("hides biometric button when biometricEnabled is false", () => {
    biometricState.biometricEnabled = false;
    render(<LoginScreen />);

    expect(screen.queryByLabelText("Sign in with biometrics")).toBeNull();
  });

  it("shows biometric button when biometricEnabled is true", () => {
    biometricState.biometricEnabled = true;
    render(<LoginScreen />);

    expect(screen.getByLabelText("Sign in with biometrics")).toBeTruthy();
  });

  it("navigates to forgot-password when forgot password link is pressed", () => {
    render(<LoginScreen />);

    fireEvent.click(screen.getByText("Forgot password?"));

    expect(mocks.push).toHaveBeenCalledWith("/forgot-password");
  });

  it("has accessibility labels on all inputs", () => {
    render(<LoginScreen />);

    expect(screen.getByLabelText("Email address")).toBeTruthy();
    expect(screen.getByLabelText("Password")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
  });
});
