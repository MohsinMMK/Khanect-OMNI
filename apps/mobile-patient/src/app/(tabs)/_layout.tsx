import { NativeTabs } from 'expo-router/unstable-native-tabs';
import * as Haptics from 'expo-haptics';
import {
  House,
  CalendarBlank,
  FolderOpen,
  Heart,
  UserCircle,
} from 'phosphor-react-native';
import { PATIENT_ROUTES } from '@khanect/shared/navigation';
import { colors } from '../../constants/colors';

/**
 * Patient tab bar (dock) using the new design system.
 *
 * Five tabs: Home, Appointments, Records, Care, Profile.
 * Uses NativeTabs (expo-router SDK 55) with Phosphor icons,
 * black primary selected state, muted defaults, and light haptics.
 */

export default function TabLayout() {
  return (
    <NativeTabs
      tintColor={colors.primary}
      iconColor={{
        default: colors.iconMuted,
        selected: colors.primary,
      }}
      labelStyle={{
        default: {
          fontSize: 12,
          fontWeight: '600',
          color: colors.textMuted,
        },
        selected: {
          fontSize: 12,
          fontWeight: '600',
          color: colors.primary,
        },
      }}
      screenListeners={{
        tabPress: () => {
          try {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          } catch {
            // Haptics unavailable (e.g. simulator) — swallow silently.
          }
        },
      }}
    >
      <NativeTabs.Trigger name={PATIENT_ROUTES.HOME}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          src={{
            default: <House size={24} color={colors.iconMuted} />,
            selected: <House size={24} color={colors.primary} weight="fill" />,
          }}
        />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={PATIENT_ROUTES.APPOINTMENTS}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'calendar', selected: 'calendar' }}
          src={{
            default: (
              <CalendarBlank size={24} color={colors.iconMuted} />
            ),
            selected: (
              <CalendarBlank size={24} color={colors.primary} weight="fill" />
            ),
          }}
        />
        <NativeTabs.Trigger.Label>Appointments</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={PATIENT_ROUTES.RECORDS}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'folder', selected: 'folder.fill' }}
          src={{
            default: <FolderOpen size={24} color={colors.iconMuted} />,
            selected: (
              <FolderOpen size={24} color={colors.primary} weight="fill" />
            ),
          }}
        />
        <NativeTabs.Trigger.Label>Records</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={PATIENT_ROUTES.CARE}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'heart', selected: 'heart.fill' }}
          src={{
            default: <Heart size={24} color={colors.iconMuted} />,
            selected: <Heart size={24} color={colors.primary} weight="fill" />,
          }}
        />
        <NativeTabs.Trigger.Label>Care</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={PATIENT_ROUTES.PROFILE}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.circle', selected: 'person.circle.fill' }}
          src={{
            default: <UserCircle size={24} color={colors.iconMuted} />,
            selected: (
              <UserCircle size={24} color={colors.primary} weight="fill" />
            ),
          }}
        />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
