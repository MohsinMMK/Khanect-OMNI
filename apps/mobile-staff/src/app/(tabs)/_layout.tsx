import { NativeTabs } from 'expo-router/unstable-native-tabs';
import * as Haptics from 'expo-haptics';
import { useTaskBadgeCount, useAlertBadgeCount } from '../../hooks/useBadgeCounts';
import { useNotifications } from '../../hooks/useNotifications';
import { mobileColorTokens, mobilePersonas } from '@khanect/shared';
import { useAuthStore } from '../../stores/authStore';

/**
 * Format a badge count for display.
 * Returns undefined when count is 0 (badge hidden).
 * Caps display at "99+" for large counts.
 */
function formatBadge(count: number): string | undefined {
  if (count <= 0) return undefined;
  return count > 99 ? '99+' : String(count);
}

type StaffRole = 'admin' | 'provider' | 'fulfillment' | 'facilities' | 'super_admin';

interface TabConfig {
  name: string;
  label: string;
  sf: string;
  md: string;
}

const TAB_CONFIGS: Record<StaffRole, TabConfig[]> = {
  provider: [
    { name: 'index', label: 'Rounds', sf: 'clipboard.fill', md: 'assignment' },
    { name: 'tasks', label: 'Tasks', sf: 'checkmark.square.fill', md: 'check_box' },
    { name: 'ot', label: 'OT', sf: 'cross.fill', md: 'local_hospital' },
    { name: 'schedule', label: 'Schedule', sf: 'calendar', md: 'calendar_today' },
    { name: 'patients', label: 'Patients', sf: 'person.2.fill', md: 'people' },
    { name: 'alerts', label: 'Alerts', sf: 'bell.fill', md: 'notifications' },
    { name: 'profile', label: 'Profile', sf: 'person.crop.circle.fill', md: 'account_circle' },
  ],
  fulfillment: [
    { name: 'index', label: 'Rounds', sf: 'clipboard.fill', md: 'assignment' },
    { name: 'tasks', label: 'Tasks', sf: 'checkmark.square.fill', md: 'check_box' },
    { name: 'pharmacy', label: 'Pharmacy', sf: 'pills.fill', md: 'medication' },
    { name: 'alerts', label: 'Alerts', sf: 'bell.fill', md: 'notifications' },
    { name: 'profile', label: 'Profile', sf: 'person.crop.circle.fill', md: 'account_circle' },
  ],
  facilities: [
    { name: 'index', label: 'Rounds', sf: 'clipboard.fill', md: 'assignment' },
    { name: 'tasks', label: 'Tasks', sf: 'checkmark.square.fill', md: 'check_box' },
    { name: 'maintenance', label: 'Maintenance', sf: 'wrench.fill', md: 'build' },
    { name: 'alerts', label: 'Alerts', sf: 'bell.fill', md: 'notifications' },
    { name: 'profile', label: 'Profile', sf: 'person.crop.circle.fill', md: 'account_circle' },
  ],
  admin: [
    { name: 'index', label: 'Rounds', sf: 'clipboard.fill', md: 'assignment' },
    { name: 'tasks', label: 'Tasks', sf: 'checkmark.square.fill', md: 'check_box' },
    { name: 'ot', label: 'OT', sf: 'cross.fill', md: 'local_hospital' },
    { name: 'schedule', label: 'Schedule', sf: 'calendar', md: 'calendar_today' },
    { name: 'patients', label: 'Patients', sf: 'person.2.fill', md: 'people' },
    { name: 'pharmacy', label: 'Pharmacy', sf: 'pills.fill', md: 'medication' },
    { name: 'maintenance', label: 'Maintenance', sf: 'wrench.fill', md: 'build' },
    { name: 'alerts', label: 'Alerts', sf: 'bell.fill', md: 'notifications' },
    { name: 'profile', label: 'Profile', sf: 'person.crop.circle.fill', md: 'account_circle' },
  ],
  super_admin: [
    { name: 'index', label: 'Rounds', sf: 'clipboard.fill', md: 'assignment' },
    { name: 'tasks', label: 'Tasks', sf: 'checkmark.square.fill', md: 'check_box' },
    { name: 'ot', label: 'OT', sf: 'cross.fill', md: 'local_hospital' },
    { name: 'schedule', label: 'Schedule', sf: 'calendar', md: 'calendar_today' },
    { name: 'patients', label: 'Patients', sf: 'person.2.fill', md: 'people' },
    { name: 'pharmacy', label: 'Pharmacy', sf: 'pills.fill', md: 'medication' },
    { name: 'maintenance', label: 'Maintenance', sf: 'wrench.fill', md: 'build' },
    { name: 'alerts', label: 'Alerts', sf: 'bell.fill', md: 'notifications' },
    { name: 'profile', label: 'Profile', sf: 'person.crop.circle.fill', md: 'account_circle' },
  ],
};

const ALL_TABS: TabConfig[] = [
  { name: 'index', label: 'Rounds', sf: 'clipboard.fill', md: 'assignment' },
  { name: 'tasks', label: 'Tasks', sf: 'checkmark.square.fill', md: 'check_box' },
  { name: 'ot', label: 'OT', sf: 'cross.fill', md: 'local_hospital' },
  { name: 'schedule', label: 'Schedule', sf: 'calendar', md: 'calendar_today' },
  { name: 'patients', label: 'Patients', sf: 'person.2.fill', md: 'people' },
  { name: 'pharmacy', label: 'Pharmacy', sf: 'pills.fill', md: 'medication' },
  { name: 'maintenance', label: 'Maintenance', sf: 'wrench.fill', md: 'build' },
  { name: 'alerts', label: 'Alerts', sf: 'bell.fill', md: 'notifications' },
  { name: 'profile', label: 'Profile', sf: 'person.crop.circle.fill', md: 'account_circle' },
];

/**
 * Staff app tab layout using NativeTabs (SDK 55 native tab bar).
 *
 * Tabs are filtered by staff role from authStore.
 * Fallback to all tabs while role is loading.
 *
 * Badge counts:
 * - Tasks: pending task count
 * - Alerts: active alert count (emergency-red when urgent alerts present)
 */
export default function TabLayout() {
  const taskCount = useTaskBadgeCount();
  const { count: alertCount, hasEmergency } = useAlertBadgeCount();
  const { unreadCount } = useNotifications();
  const staffPersona = mobilePersonas.staff;
  const role = useAuthStore((state) => state.role);

  const taskBadge = formatBadge(taskCount);
  const alertBadge = formatBadge(alertCount);
  const notificationBadge = formatBadge(unreadCount);

  const visibleTabs = role ? (TAB_CONFIGS[role as StaffRole] ?? ALL_TABS) : ALL_TABS;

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
      {visibleTabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf as any} md={tab.md as any} />
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          {tab.name === 'tasks' && taskBadge != null && (
            <NativeTabs.Trigger.Badge>{taskBadge}</NativeTabs.Trigger.Badge>
          )}
          {tab.name === 'alerts' && alertBadge != null && (
            <NativeTabs.Trigger.Badge>{alertBadge}</NativeTabs.Trigger.Badge>
          )}
          {tab.name === 'profile' && notificationBadge != null && (
            <NativeTabs.Trigger.Badge>{notificationBadge}</NativeTabs.Trigger.Badge>
          )}
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
