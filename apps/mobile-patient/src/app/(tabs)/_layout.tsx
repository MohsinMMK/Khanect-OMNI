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
import { mobileColorTokens, mobilePersonas } from '@khanect/shared';

/**
 * Patient tab configuration driven by shared route constants.
 *
 * Five tabs: Home, Appointments, Records, Care, Profile.
 * Uses NativeTabs (expo-router SDK 55) with Phosphor icons
 * and light haptic feedback on tab press.
 */

/** Badge count for the Care tab. Returns undefined when not available. */
function useCareTabBadge(): string | undefined {
  // Placeholder: wire to useUnreadCount from @khanect/data-layer
  // when the real-time unread messages query is available.
  return undefined;
}

/** Format badge text, capping at 99+. */
function formatBadge(count: string | undefined): string | undefined {
  if (!count) return undefined;
  const n = Number(count);
  if (Number.isNaN(n) || n <= 0) return undefined;
  return n > 99 ? '99+' : String(n);
}

export default function TabLayout() {
  const rawBadge = useCareTabBadge();
  const careBadge = formatBadge(rawBadge);
  const patientPersona = mobilePersonas.patient;

  return (
    <NativeTabs
      tintColor={patientPersona.accent}
      iconColor={{
        default: mobileColorTokens.mutedForeground,
        selected: patientPersona.accent,
      }}
      labelStyle={{
        default: {
          fontSize: 12,
          fontWeight: '600',
          color: mobileColorTokens.mutedForeground,
        },
        selected: {
          fontSize: 12,
          fontWeight: '600',
          color: patientPersona.accent,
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
            default: <House size={24} color={mobileColorTokens.mutedForeground} />,
            selected: <House size={24} color={patientPersona.accent} weight="fill" />,
          }}
        />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={PATIENT_ROUTES.APPOINTMENTS}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'calendar', selected: 'calendar' }}
          src={{
            default: (
              <CalendarBlank size={24} color={mobileColorTokens.mutedForeground} />
            ),
            selected: (
              <CalendarBlank size={24} color={patientPersona.accent} weight="fill" />
            ),
          }}
        />
        <NativeTabs.Trigger.Label>Appointments</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={PATIENT_ROUTES.RECORDS}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'folder', selected: 'folder.fill' }}
          src={{
            default: <FolderOpen size={24} color={mobileColorTokens.mutedForeground} />,
            selected: (
              <FolderOpen size={24} color={patientPersona.accent} weight="fill" />
            ),
          }}
        />
        <NativeTabs.Trigger.Label>Records</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={PATIENT_ROUTES.CARE}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'heart', selected: 'heart.fill' }}
          src={{
            default: <Heart size={24} color={mobileColorTokens.mutedForeground} />,
            selected: <Heart size={24} color={patientPersona.accent} weight="fill" />,
          }}
        />
        <NativeTabs.Trigger.Label>Care</NativeTabs.Trigger.Label>
        {careBadge ? (
          <NativeTabs.Trigger.Badge>{careBadge}</NativeTabs.Trigger.Badge>
        ) : null}
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name={PATIENT_ROUTES.PROFILE}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.circle', selected: 'person.circle.fill' }}
          src={{
            default: <UserCircle size={24} color={mobileColorTokens.mutedForeground} />,
            selected: (
              <UserCircle size={24} color={patientPersona.accent} weight="fill" />
            ),
          }}
        />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
