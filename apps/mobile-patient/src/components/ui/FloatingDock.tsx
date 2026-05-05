import { View, Text, TouchableOpacity } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import {
  House,
  CalendarBlank,
  FolderOpen,
  Heart,
  UserCircle,
  MagnifyingGlass,
} from 'phosphor-react-native';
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

export function FloatingDock() {
  const pathname = usePathname();
  const router = useRouter();
  const haptics = useHaptics();

  const activeTab = TABS.find((t) => {
    if (t.href === '/') return pathname === '/' || pathname === '/index';
    return pathname.startsWith(t.href);
  })?.name ?? 'index';

  const handleTabPress = (href: string) => {
    haptics.light();
    router.replace(href);
  };

  return (
    <View className="absolute bottom-6 left-0 right-0 px-5 flex-row items-center justify-between"
    >
      {/* Main dock */}
      <View className="flex-row items-center bg-surface dark:bg-surface-dark rounded-pill px-2 py-2 shadow-lg border border-border dark:border-border-dark"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.name;
          const Icon = tab.icon;
          return (
            <TouchableOpacity
              key={tab.name}
              activeOpacity={0.8}
              onPress={() => handleTabPress(tab.href)}
              className={cn(
                'flex-row items-center justify-center h-10',
                isActive
                  ? 'bg-primary dark:bg-primary-dark rounded-pill px-4'
                  : 'px-3'
              )}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
            >
              <Icon
                size={22}
                color={isActive ? colors.primaryForeground : colors.iconMuted}
                weight={isActive ? 'fill' : 'regular'}
              />
              {isActive && (
                <Text className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-sm ml-2"
                  maxFontSizeMultiplier={1.2}
                >
                  {tab.label}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Search pill */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => { haptics.light(); router.push('/find-doctor'); }}
        className="w-12 h-12 bg-surface dark:bg-surface-dark rounded-pill items-center justify-center shadow-lg border border-border dark:border-border-dark ml-3"
        accessibilityRole="button"
        accessibilityLabel="Search doctors"
      >
        <MagnifyingGlass size={20} color={colors.icon} />
      </TouchableOpacity>
    </View>
  );
}
