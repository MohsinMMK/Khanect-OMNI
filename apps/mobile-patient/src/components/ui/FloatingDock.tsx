import { View, Text, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
import { GlassSurface } from './GlassSurface';

const TABS = [
  { name: 'index', href: '/', label: 'Home', icon: House },
  { name: 'appointments', href: '/appointments', label: 'Appointments', icon: CalendarBlank },
  { name: 'records', href: '/records', label: 'Records', icon: FolderOpen },
  { name: 'care', href: '/find-care', label: 'Care', icon: Heart },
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
    <View className="absolute bottom-6 left-0 right-0 px-5 flex-row items-center justify-between">
      <GlassSurface variant="dock" className="flex-row items-center px-2 py-2">
        <View className="flex-row items-center">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.name;
            const Icon = tab.icon;
            return (
              <TouchableOpacity
                key={tab.name}
                activeOpacity={0.8}
                onPress={() => handleTabPress(tab.href)}
                className={cn('flex-row items-center justify-center h-10 overflow-hidden', isActive ? 'rounded-pill px-4' : 'px-3')}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: isActive }}
              >
                {isActive ? (
                  <LinearGradient
                    colors={['#2D90FF', '#6B5BFF', '#6CE2FF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    className="absolute inset-0 rounded-pill"
                  />
                ) : null}
                <Icon
                  size={22}
                  color={isActive ? colors.primaryForeground : colors.iconMuted}
                  weight={isActive ? 'fill' : 'regular'}
                />
                {isActive && (
                  <Text className="text-white font-inter font-semibold text-label-sm ml-2" maxFontSizeMultiplier={1.2}>
                    {tab.label}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </GlassSurface>

      <GlassSurface variant="pill" className="w-12 h-12 ml-3">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => { haptics.light(); router.push('/find-doctor'); }}
          className="w-12 h-12 rounded-pill items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel="Search doctors"
        >
          <MagnifyingGlass size={20} color={colors.icon} />
        </TouchableOpacity>
      </GlassSurface>
    </View>
  );
}
