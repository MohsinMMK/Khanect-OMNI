import { NativeTabs } from 'expo-router/unstable-native-tabs';
import * as Haptics from 'expo-haptics';
import { useTaskBadgeCount, useAlertBadgeCount } from '../../hooks/useBadgeCounts';
import { mobileColorTokens, mobilePersonas } from '@khanect/shared';

/**
 * Format a badge count for display.
 * Returns undefined when count is 0 (badge hidden).
 * Caps display at "99+" for large counts.
 */
function formatBadge(count: number): string | undefined {
  if (count <= 0) return undefined;
  return count > 99 ? '99+' : String(count);
}

/**
 * Staff app tab layout using NativeTabs (SDK 55 native tab bar).
 *
 * Five tabs: Rounds, Tasks, Schedule, Alerts, Profile.
 * Scan is no longer a tab -- it lives at /scan (non-tab route)
 * and is accessible via FAB on Rounds/Tasks or header icon elsewhere.
 *
 * Badge counts:
 * - Tasks: pending task count
 * - Alerts: active alert count (emergency-red when urgent alerts present)
 *
 * SF Symbol names are for iOS; md names are for Android Material Symbols.
 */
export default function TabLayout() {
  const taskCount = useTaskBadgeCount();
  const { count: alertCount, hasEmergency } = useAlertBadgeCount();
  const staffPersona = mobilePersonas.staff;

  const taskBadge = formatBadge(taskCount);
  const alertBadge = formatBadge(alertCount);

  return (
    <NativeTabs
      tintColor={staffPersona.accent}
      badgeBackgroundColor={
        hasEmergency ? mobileColorTokens.destructive : staffPersona.accent
      }
      screenListeners={{
        tabPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf="clipboard.fill" md="assignment" />
        <NativeTabs.Trigger.Label>Rounds</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="tasks">
        <NativeTabs.Trigger.Icon sf="checkmark.square.fill" md="check_box" />
        <NativeTabs.Trigger.Label>Tasks</NativeTabs.Trigger.Label>
        {taskBadge != null && (
          <NativeTabs.Trigger.Badge>{taskBadge}</NativeTabs.Trigger.Badge>
        )}
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="schedule">
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_today" />
        <NativeTabs.Trigger.Label>Schedule</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="alerts">
        <NativeTabs.Trigger.Icon sf="bell.fill" md="notifications" />
        <NativeTabs.Trigger.Label>Alerts</NativeTabs.Trigger.Label>
        {alertBadge != null && (
          <NativeTabs.Trigger.Badge>{alertBadge}</NativeTabs.Trigger.Badge>
        )}
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Icon sf="person.crop.circle.fill" md="account_circle" />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
