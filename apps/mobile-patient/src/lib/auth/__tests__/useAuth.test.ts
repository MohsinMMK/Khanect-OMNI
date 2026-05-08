// @ts-nocheck
// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useAuth } from '../useAuth';
import { supabase } from '../../supabase';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useAuthStore } from '../../../stores/authStore';
import {
  initializeFromSession,
  refreshAccessToken,
  clearTokens,
  hasValidTokens,
} from '../token';
import { revokeBiometricCredential } from '../biometric';

/* ─── Mocks ─── */

vi.mock('react-native', () => {
  const listeners = new Set();
  let currentState = 'active';
  return {
    AppState: {
      get currentState() {
        return currentState;
      },
      set currentState(next) {
        currentState = next;
      },
      addEventListener: vi.fn((_event, handler) => {
        listeners.add(handler);
        return { remove: vi.fn(() => listeners.delete(handler)) };
      }),
      __simulateChange: (next) => {
        currentState = next;
        listeners.forEach((h) => h(next));
      },
    },
    Platform: { OS: 'ios' },
  };
});

vi.mock('@react-native-community/netinfo', () => ({
  default: {
    fetch: vi.fn(),
  },
}));

vi.mock('../../supabase', () => {
  let stateCallback = null;
  return {
    supabase: {
      auth: {
        getSession: vi.fn(),
        signOut: vi.fn(),
        onAuthStateChange: vi.fn((callback) => {
          stateCallback = callback;
          return {
            data: {
              subscription: {
                unsubscribe: vi.fn(),
              },
            },
          };
        }),
        __simulateAuthStateChange: (event, session) => {
          stateCallback?.(event, session);
        },
      },
    },
  };
});

vi.mock('../../../stores/authStore', () => {
  const state = {
    user: null,
    session: null,
    isLoading: true,
    isAuthenticated: false,
    biometricEnabled: false,
    biometricConsentGiven: false,
    setUser: vi.fn(),
    setBiometricEnabled: vi.fn(),
    setBiometricConsentGiven: vi.fn(),
    signOut: vi.fn(),
    initializeAuth: vi.fn(),
  };
  const setState = vi.fn((update) => {
    Object.assign(state, update);
  });
  const useAuthStore = () => state;
  useAuthStore.setState = setState;
  useAuthStore.getState = () => state;
  return { useAuthStore };
});

vi.mock('../../../components/feedback/Toast', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}));

vi.mock('../token', () => ({
  TokenError: class TokenError extends Error {
    constructor(message, code, statusCode) {
      super(message);
      this.code = code;
      this.statusCode = statusCode;
    }
  },
  initializeFromSession: vi.fn(),
  refreshAccessToken: vi.fn(),
  clearTokens: vi.fn(),
  hasValidTokens: vi.fn(),
  getTokenStatus: vi.fn(),
  isAuthError: vi.fn(),
}));

vi.mock('../biometric', () => ({
  revokeBiometricCredential: vi.fn(),
}));

/* ─── Tests ─── */

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: null,
      session: null,
      isLoading: true,
      isAuthenticated: false,
      biometricEnabled: false,
      biometricConsentGiven: false,
    });
    (AppState as any).currentState = 'active';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('1. initializes and sets isLoading to false', async () => {
    (supabase.auth.getSession as any).mockResolvedValue({ data: { session: null } });

    renderHook(() => useAuth());

    await waitFor(() =>
      expect(useAuthStore.setState).toHaveBeenCalledWith({ isLoading: false })
    );
  });

  it('2. SIGNED_IN event updates store state', async () => {
    (supabase.auth.getSession as any).mockResolvedValue({ data: { session: null } });

    renderHook(() => useAuth());

    await waitFor(() =>
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled()
    );

    const session = { user: { id: 'u1', email: 'a@b.com' } } as any;
    (supabase.auth as any).__simulateAuthStateChange('SIGNED_IN', session);

    await waitFor(() => expect(initializeFromSession).toHaveBeenCalled());
    expect(useAuthStore.setState).toHaveBeenCalledWith(
      expect.objectContaining({
        session,
        user: session.user,
        isAuthenticated: true,
        isLoading: false,
      })
    );
  });

  it('3. SIGNED_OUT event clears tokens and state', async () => {
    (supabase.auth.getSession as any).mockResolvedValue({ data: { session: null } });

    renderHook(() => useAuth());

    await waitFor(() =>
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled()
    );

    (supabase.auth as any).__simulateAuthStateChange('SIGNED_OUT', null);

    await waitFor(() => expect(clearTokens).toHaveBeenCalled());
    expect(useAuthStore.setState).toHaveBeenCalledWith(
      expect.objectContaining({
        session: null,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      })
    );
  });

  it('4a. foreground online with valid tokens does not attempt refresh', async () => {
    (supabase.auth.getSession as any).mockResolvedValue({ data: { session: null } });
    (NetInfo.fetch as any).mockResolvedValue({ isConnected: true });
    (hasValidTokens as any).mockResolvedValue(true);

    useAuthStore.setState({ isAuthenticated: true });
    (AppState as any).currentState = 'background';

    renderHook(() => useAuth());

    await act(async () => {
      await Promise.resolve();
    });

    (AppState as any).__simulateChange('active');

    await waitFor(() => expect(NetInfo.fetch).toHaveBeenCalled());
    expect(hasValidTokens).toHaveBeenCalled();
    expect(refreshAccessToken).not.toHaveBeenCalled();
    expect(useAuthStore.getState().signOut).not.toHaveBeenCalled();
  });

  it('4b. foreground online with invalid tokens attempts refresh', async () => {
    (supabase.auth.getSession as any).mockResolvedValue({ data: { session: null } });
    (NetInfo.fetch as any).mockResolvedValue({ isConnected: true });
    (hasValidTokens as any).mockResolvedValue(false);
    (refreshAccessToken as any).mockResolvedValue(true);

    useAuthStore.setState({ isAuthenticated: true });
    (AppState as any).currentState = 'background';

    renderHook(() => useAuth());

    await act(async () => {
      await Promise.resolve();
    });

    (AppState as any).__simulateChange('active');

    await waitFor(() => expect(refreshAccessToken).toHaveBeenCalled());
  });

  it('5. foreground offline skips refresh and signOut', async () => {
    (supabase.auth.getSession as any).mockResolvedValue({ data: { session: null } });
    (NetInfo.fetch as any).mockResolvedValue({ isConnected: false });

    useAuthStore.setState({ isAuthenticated: true });
    (AppState as any).currentState = 'background';

    renderHook(() => useAuth());

    await act(async () => {
      await Promise.resolve();
    });

    (AppState as any).__simulateChange('active');

    await waitFor(() => expect(NetInfo.fetch).toHaveBeenCalled());
    expect(hasValidTokens).not.toHaveBeenCalled();
    expect(refreshAccessToken).not.toHaveBeenCalled();
    expect(useAuthStore.getState().signOut).not.toHaveBeenCalled();
  });

  it('6. USER_UPDATED with password_change revokes biometric credential', async () => {
    (supabase.auth.getSession as any).mockResolvedValue({ data: { session: null } });

    renderHook(() => useAuth());

    await waitFor(() =>
      expect(supabase.auth.onAuthStateChange).toHaveBeenCalled()
    );

    const session = {
      user: {
        id: 'u1',
        user_metadata: { password_change: true },
      },
    } as any;

    (supabase.auth as any).__simulateAuthStateChange('USER_UPDATED', session);

    await waitFor(() => expect(revokeBiometricCredential).toHaveBeenCalled());
  });

  it('7. signOut clears tokens, supabase session, and store', async () => {
    (supabase.auth.getSession as any).mockResolvedValue({ data: { session: null } });

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await Promise.resolve();
    });

    await result.current.signOut();

    expect(clearTokens).toHaveBeenCalled();
    expect(supabase.auth.signOut).toHaveBeenCalled();
    expect(useAuthStore.getState().signOut).toHaveBeenCalled();
  });

  it('8. sets up 4-minute periodic refresh interval when authenticated', async () => {
    const setIntervalSpy = vi
      .spyOn(global, 'setInterval')
      .mockReturnValue(999 as any);
    (supabase.auth.getSession as any).mockResolvedValue({ data: { session: null } });

    useAuthStore.setState({ isAuthenticated: true });

    renderHook(() => useAuth());

    await act(async () => {
      await Promise.resolve();
    });

    expect(setIntervalSpy).toHaveBeenCalledTimes(1);
    expect(setIntervalSpy).toHaveBeenCalledWith(
      expect.any(Function),
      4 * 60 * 1000
    );

    const intervalCallback = setIntervalSpy.mock.calls[0][0] as () => void;
    intervalCallback();

    expect(refreshAccessToken).toHaveBeenCalled();

    setIntervalSpy.mockRestore();
  });
});
