import { describe, expect, it } from "vite-plus/test";
import * as Notifications from "expo-notifications";
import { hasGrantedNotificationPermission } from "./pushPermissions";

describe("hasGrantedNotificationPermission", () => {
  it("returns true when notification permission is granted", () => {
    expect(
      hasGrantedNotificationPermission({
        status: "granted",
      } as unknown as Notifications.NotificationPermissionsStatus),
    ).toBe(true);
  });

  it("returns true when iOS permission is provisional", () => {
    expect(
      hasGrantedNotificationPermission({
        status: "undetermined",
        ios: {
          status: 3,
        },
      } as unknown as Notifications.NotificationPermissionsStatus),
    ).toBe(true);
  });

  it("returns false when notification permission is denied", () => {
    expect(
      hasGrantedNotificationPermission({
        status: "denied",
        ios: {
          status: 1,
        },
      } as unknown as Notifications.NotificationPermissionsStatus),
    ).toBe(false);
  });
});
