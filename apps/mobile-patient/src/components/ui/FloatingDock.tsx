import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import {
  CalendarBlank,
  FolderOpen,
  Heart,
  House,
  MagnifyingGlass,
  UserCircle,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { cn } from '../../lib/utils';
import { useHaptics } from '../../hooks/useHaptics';

const TABS = [
  { name: 'index', href: '/', label: 'Home', icon: House },
  { name: 'appointments', href: '/appointments', label: 'Appointments', icon: CalendarBlank },
  { name: 'records', href: '/records', label: 'Records', icon: FolderOpen },
  { name: 'care', href: '/care', label: 'Care', icon: Heart },
  { name: 'profile', href: '/profile', label: 'Profile', icon: UserCircle },
];

const dockShadow = {
  shadowColor: '#101211',
  shadowOffset: { width: 0, height: 14 },
  shadowOpacity: Platform.OS === 'ios' ? 0.12 : 0.18,
  shadowRadius: 24,
  elevation: 8,
};

const circularActionShadow = {
  shadowColor: '#101211',
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: Platform.OS === 'ios' ? 0.1 : 0.16,
  shadowRadius: 22,
  elevation: 7,
};

interface FloatingDockProps {
  badgeCounts?: Record<string, number>;
}

export function FloatingDock({ badgeCounts }: FloatingDockProps) {
  const pathname = usePathname();
  const router = useRouter();
  const haptics = useHaptics();
  const insets = useSafeAreaInsets();

  const activeTab = TABS.find((t) => {
    if (t.href === '/') return pathname === '/' || pathname === '/index';
    return pathname.startsWith(t.href);
  })?.name ?? 'index';

  const handleTabPress = (href: string) => {
    haptics.light();
    router.replace(href);
  };

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 px-5 flex-row items-center justify-between"
      style={{ bottom: Math.max(insets.bottom + 10, 24) }}
    >
      <View
        className="flex-row items-center rounded-pill border border-border bg-surface px-2 py-2"
        style={dockShadow}
        accessibilityRole="tablist"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.name;
          const Icon = tab.icon;
          return (
            <TouchableOpacity
              key={tab.name}
              activeOpacity={0.82}
              onPress={() => handleTabPress(tab.href)}
              className={cn(
                'flex-row h-10 items-center justify-center rounded-pill',
                isActive ? 'bg-primary px-4' : 'px-3'
              )}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
              testID={`tab-${tab.name}`}
            >
              <View className="relative">
                <Icon
                  size={21}
                  color={isActive ? colors.primaryForeground : colors.iconMuted}
                  weight={isActive ? 'fill' : 'regular'}
                />
                {badgeCounts && badgeCounts[tab.name] ? (
                  <View className="absolute -right-2 -top-1.5 h-4 min-w-[16px] items-center justify-center rounded-full bg-error px-1">
                    <Text
                      className="font-inter text-[10px] font-bold text-white"
                      maxFontSizeMultiplier={1.1}
                    >
                      {badgeCounts[tab.name] > 99 ? '99+' : badgeCounts[tab.name]}
                    </Text>
                  </View>
                ) : null}
              </View>
              {isActive ? (
                <Text className="ml-2 font-inter text-label-sm font-semibold text-primary-foreground" maxFontSizeMultiplier={1.2}>
                  {tab.label}
                </Text>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        activeOpacity={0.82}
        onPress={() => {
          haptics.light();
          router.push('/find-doctor');
        }}
        className="ml-3 h-12 w-12 items-center justify-center rounded-pill border border-border bg-surface"
        style={circularActionShadow}
        accessibilityRole="button"
        accessibilityLabel="Search doctors"
      >
        <MagnifyingGlass size={20} color={colors.icon} />
      </TouchableOpacity>
    </View>
  );
}
