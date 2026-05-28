import { beforeEach, describe, expect, it, vi } from 'vitest';

const secureStore = vi.hoisted(() => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
}));
const asyncStorage = vi.hoisted(() => ({
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
}));

vi.mock('expo-secure-store', () => secureStore);
vi.mock('@react-native-async-storage/async-storage', () => ({ default: asyncStorage }));

describe('secureCache', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it('writes small PHI only to SecureStore with explicit options', async () => {
    const { setCachedData } = await import('./secureCache');

    await setCachedData('appointments', { providerName: 'Dr Rao' });

    expect(secureStore.setItemAsync).toHaveBeenCalledWith(
      'phi:appointments',
      expect.stringContaining('Dr Rao'),
      expect.objectContaining({
        keychainAccessible: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
        requireAuthentication: false,
      }),
    );
    expect(asyncStorage.setItem).not.toHaveBeenCalled();
    expect(asyncStorage.removeItem).toHaveBeenCalledWith('phi:appointments');
  });

  it('refuses oversized PHI plaintext fallback and clears old AsyncStorage value', async () => {
    const { setCachedData } = await import('./secureCache');

    await setCachedData('large', { notes: 'x'.repeat(5000) });

    expect(asyncStorage.setItem).not.toHaveBeenCalled();
    expect(secureStore.deleteItemAsync).toHaveBeenCalledWith('phi:large');
    expect(asyncStorage.removeItem).toHaveBeenCalledWith('phi:large');
  });
});
