import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';

// Mock expo-secure-store
const mockSecureStore = {
  setItemAsync: vi.fn(),
  getItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
};
vi.mock('expo-secure-store', () => mockSecureStore);

// Mock expo-router
const mockReplace = vi.fn();
vi.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

// Mock supabase
const mockSignOut = vi.fn();
vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      signOut: mockSignOut,
    },
  },
}));

// Mock token clearTokens
const mockClearTokens = vi.fn();
vi.mock('../../lib/auth/token', () => ({
  clearTokens: mockClearTokens,
}));

import ConsentScreen from '../consent';

describe('ConsentScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders DPDP consent text', () => {
    render(<ConsentScreen />);
    expect(screen.getByText('Data Privacy Consent')).toBeTruthy();
    expect(screen.getByText(/treatment purposes only/)).toBeTruthy();
    expect(screen.getByText('I Agree')).toBeTruthy();
    expect(screen.getByText('Decline')).toBeTruthy();
  });

  it('Agree writes consent flag and navigates to tabs', async () => {
    render(<ConsentScreen />);

    fireEvent.press(screen.getByLabelText('I Agree to data privacy consent'));

    await waitFor(() => {
      expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith('dpdp.staff_consent_given', 'true');
      expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
    });
  });

  it('Decline calls signOut, clears tokens, deletes consent, and navigates to login', async () => {
    render(<ConsentScreen />);

    fireEvent.press(screen.getByLabelText('Decline data privacy consent'));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled();
      expect(mockClearTokens).toHaveBeenCalled();
      expect(mockSecureStore.deleteItemAsync).toHaveBeenCalledWith('dpdp.staff_consent_given');
      expect(mockReplace).toHaveBeenCalledWith('/login');
    });
  });
});
