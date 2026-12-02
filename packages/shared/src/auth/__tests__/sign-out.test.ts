import { describe, it, expect, vi } from 'vite-plus/test';
import { signOutWithLocalFallback } from '../sign-out.js';

describe('signOutWithLocalFallback', () => {
  it('performs a single global sign-out when it succeeds', async () => {
    const signOut = vi.fn().mockResolvedValue({ error: null });

    await signOutWithLocalFallback({ signOut });

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledWith();
  });

  it('falls back to a local sign-out when the global sign-out returns an error', async () => {
    const signOut = vi
      .fn()
      .mockResolvedValueOnce({ error: { name: 'AuthRetryableFetchError', status: 0 } })
      .mockResolvedValueOnce({ error: null });

    await signOutWithLocalFallback({ signOut });

    expect(signOut).toHaveBeenNthCalledWith(2, { scope: 'local' });
  });

  it('falls back to a local sign-out when the global sign-out throws', async () => {
    const signOut = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Network request failed'))
      .mockResolvedValueOnce({ error: null });

    await signOutWithLocalFallback({ signOut });

    expect(signOut).toHaveBeenNthCalledWith(2, { scope: 'local' });
  });

  it('never throws, even when the local fallback fails', async () => {
    const signOut = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockRejectedValueOnce(new Error('storage locked'));

    await expect(signOutWithLocalFallback({ signOut })).resolves.toBeUndefined();
  });
});
