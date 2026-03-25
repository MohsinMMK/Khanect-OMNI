import { describe, expect, it } from 'vitest';
import { hasGrantedNotificationPermission } from './pushPermissions';

describe('hasGrantedNotificationPermission', () => {
  it('returns true when notification permission is granted', () => {
    expect(
      hasGrantedNotificationPermission({
        status: 'granted',
      }),
    ).toBe(true);
  });

  it('returns true when iOS permission is provisional', () => {
    expect(
      hasGrantedNotificationPermission({
        status: 'undetermined',
        ios: {
          status: 3,
        },
      }),
    ).toBe(true);
  });

  it('returns false when notification permission is denied', () => {
    expect(
      hasGrantedNotificationPermission({
        status: 'denied',
        ios: {
          status: 1,
        },
      }),
    ).toBe(false);
  });
});
