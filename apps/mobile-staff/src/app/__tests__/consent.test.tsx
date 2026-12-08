/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const mockReplace = vi.fn();
const mockSignOut = vi.fn();
const mockSetItemAsync = vi.fn();
const mockDeleteItemAsync = vi.fn();

vi.mock("expo-secure-store", () => ({
  setItemAsync: (...args: unknown[]) => mockSetItemAsync(...args),
  getItemAsync: vi.fn(),
  deleteItemAsync: (...args: unknown[]) => mockDeleteItemAsync(...args),
}));

vi.mock("expo-router", () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock("../../stores/authStore", () => ({
  useAuthStore: {
    getState: () => ({ signOut: () => mockSignOut() }),
  },
}));

vi.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("phosphor-react-native", () => ({
  ShieldCheck: () => null,
}));

vi.mock("react-native", async () => {
  const actual = await vi.importActual("react-native");
  return {
    ...actual,
    Alert: {
      alert: (
        _title: string,
        _message: string,
        buttons?: Array<{ text: string; onPress?: () => void }>,
      ) => {
        // In tests, immediately call the first button's onPress
        buttons?.[0]?.onPress?.();
      },
    },
  };
});

import ConsentScreen from "../consent";

describe("ConsentScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders DPDP consent text", () => {
    render(<ConsentScreen />);
    expect(screen.getByText("Data Privacy Consent")).toBeTruthy();
    expect(screen.getByText(/treatment purposes only/)).toBeTruthy();
    expect(screen.getByText("I Agree")).toBeTruthy();
    expect(screen.getByText("Decline")).toBeTruthy();
  });

  it("Agree writes consent flag and navigates to tabs", async () => {
    render(<ConsentScreen />);

    fireEvent.click(screen.getByText("I Agree"));

    await waitFor(() => {
      expect(mockSetItemAsync).toHaveBeenCalledWith("dpdp.staff_consent_given", "true");
      expect(mockReplace).toHaveBeenCalledWith("/(tabs)");
    });
  });

  it("Decline signs out via the auth store (tokens + query cache), deletes consent, and navigates to login", async () => {
    render(<ConsentScreen />);

    fireEvent.click(screen.getByText("Decline"));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled();
      expect(mockDeleteItemAsync).toHaveBeenCalledWith("dpdp.staff_consent_given");
    });
    expect(mockReplace).toHaveBeenCalledWith("/login");
  });
});
