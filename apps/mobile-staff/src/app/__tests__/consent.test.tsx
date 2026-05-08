import { describe, it, expect, vi, beforeEach } from 'vitest';

// Hoisted mocks must be declared before any other imports
const mockReplace = vi.fn();
const mockSignOut = vi.fn();
const mockClearTokens = vi.fn();
const mockSetItemAsync = vi.fn();
const mockDeleteItemAsync = vi.fn();

vi.mock('expo-secure-store', () => ({
  setItemAsync: (...args: unknown[]) => mockSetItemAsync(...args),
  getItemAsync: vi.fn(),
  deleteItemAsync: (...args: unknown[]) => mockDeleteItemAsync(...args),
}));

vi.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      signOut: () => mockSignOut(),
    },
  },
}));

vi.mock('../../lib/auth/token', () => ({
  clearTokens: () => mockClearTokens(),
}));

import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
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
      expect(mockSetItemAsync).toHaveBeenCalledWith('dpdp.staff_consent_given', 'true');
      expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
    });
  });

  it('Decline calls signOut, clears tokens, deletes consent, and navigates to login', async () => {
    render(<ConsentScreen />);

    fireEvent.press(screen.getByLabelText('Decline data privacy consent'));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled();
      expect(mockClearTokens).toHaveBeenCalled();
      expect(mockDeleteItemAsync).toHaveBeenCalledWith('dpdp.staff_consent_given');
      expect(mockReplace).toHaveBeenCalledWith('/login');
    });
  });
});
