import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, SectionList, Text, View, Alert, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { format, parseISO } from 'date-fns';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, Clock, Heart, Flask } from 'phosphor-react-native';
import { EmptyState } from '@khanect/shared';
import { colors } from '../../../constants/colors';
import { TimelineItem } from '../../../components/timeline/TimelineItem';
import { AnimatedPressable } from '../../../components/animations/AnimatedPressable';
import { FadeIn, StaggerContainer } from '../../../components/animations';
import { OfflineBanner } from '../../../components/feedback/OfflineBanner';
import { SkeletonCard } from '../../../components/animations/Skeleton';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';
import { useHaptics } from '../../../hooks/useHaptics';
import { getMyTimeline, type TimelineEvent } from '../../../lib/api/patient-self';

type FilterKind = 'All' | 'appointment' | 'vital' | 'lab';

const filterChips: { label: string; value: FilterKind; icon: React.ReactNode }[] = [
  { label: 'All', value: 'All', icon: <Calendar size={14} color={colors.primary} /> },
  { label: 'Appointments', value: 'appointment', icon: <Calendar size={14} color={colors.primary} /> },
  { label: 'Vitals', value: 'vital', icon: <Heart size={14} color={colors.accent} /> },
  { label: 'Labs', value: 'lab', icon: <Flask size={14} color={colors.warning} /> },
];

interface TimelineSection {
  title: string;
  data: TimelineEvent[];
}

function groupByMonth(events: TimelineEvent[]): TimelineSection[] {
  const groups = new Map<string, TimelineEvent[]>();

  for (const event of events) {
    const monthKey = format(parseISO(event.occurred_at), 'yyyy-MM');
    const monthLabel = format(parseISO(event.occurred_at), 'MMMM yyyy');
    if (!groups.has(monthLabel)) {
      groups.set(monthLabel, []);
    }
    groups.get(monthLabel)!.push(event);
  }

  return Array.from(groups.entries()).map(([title, data]) => ({ title, data }));
}

export default function TimelineScreen() {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const haptics = useHaptics();

  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterKind>('All');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);

  const loadTimeline = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getMyTimeline();
      setEvents(data);
      setLastSyncedAt(Date.now());
    } catch (err) {
      console.error('Timeline load failed:', err);
      // If offline and cache returned, lastSyncedAt stays previous
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTimeline();
  }, [loadTimeline]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadTimeline();
    } finally {
      setRefreshing(false);
    }
  }, [loadTimeline]);

  const filteredEvents = useMemo(() => {
    if (activeFilter === 'All') return events;
    return events.filter((e) => e.kind === activeFilter);
  }, [activeFilter, events]);

  const sections = useMemo(() => groupByMonth(filteredEvents), [filteredEvents]);

  const handleEventPress = useCallback(
    (event: TimelineEvent) => {
      haptics.light();
      switch (event.kind) {
        case 'appointment':
          router.push(`/appointments/${event.entity_id}`);
          break;
        case 'vital':
          Alert.alert('Vitals Recorded', `${event.title}\n\n${event.subtitle || ''}`, [
            { text: 'OK' },
          ]);
          break;
        case 'lab':
          Alert.alert('Lab Result', `${event.title}\n\n${event.subtitle || ''}`, [
            { text: 'OK' },
          ]);
          break;
      }
    },
    [haptics, router]
  );

  const renderItem = useCallback(
    ({
      item,
      index,
      section,
    }: {
      item: TimelineEvent;
      index: number;
      section: { data: TimelineEvent[] };
    }) => (
      <TimelineItem
        event={item}
        isFirst={index === 0}
        isLast={index === section.data.length - 1}
        onPress={handleEventPress}
      />
    ),
    [handleEventPress]
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: TimelineSection }) => (
      <View className="bg-background pb-2 pt-4 dark:bg-background-dark">
        <Text
          className="font-inter text-label-sm font-semibold uppercase tracking-wide text-text-muted"
          maxFontSizeMultiplier={1.1}
        >
          {section.title}
        </Text>
      </View>
    ),
    []
  );

  const syncText = useMemo(() => {
    if (!lastSyncedAt) return null;
    return `Last synced ${formatDistanceToNowCompat(lastSyncedAt)}`;
  }, [lastSyncedAt]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
        <View className="px-screen-padding pt-6">
          <Text className="font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25}>
            Health Timeline
          </Text>
        </View>
        <View className="px-screen-padding pt-4">
          <StaggerContainer staggerDelay={100}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </StaggerContainer>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {isOffline ? <OfflineBanner /> : null}

      {/* Header */}
      <View className="px-screen-padding pt-6">
        <FadeIn delay={0}>
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.2}>
                Your health journey
              </Text>
              <Text className="mt-1 font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25}>
                Health Timeline
              </Text>
            </View>
            {syncText ? (
              <View className="flex-row items-center gap-1">
                <Clock size={12} color={colors.textSubtle} />
                <Text className="font-inter text-body-xs text-text-subtle" maxFontSizeMultiplier={1.1}>
                  {syncText}
                </Text>
              </View>
            ) : null}
          </View>
        </FadeIn>

        {/* Filter chips */}
        <FadeIn delay={50}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingTop: 16, paddingBottom: 8 }}
            data={filterChips}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => {
              const isActive = activeFilter === item.value;
              return (
                <AnimatedPressable
                  scale={0.96}
                  hapticStyle="light"
                  onPress={() => {
                    haptics.light();
                    setActiveFilter(item.value);
                  }}
                  className={`flex-row items-center gap-1.5 rounded-pill px-4 py-2.5 ${
                    isActive ? 'bg-primary' : 'border border-border bg-surface'
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by ${item.label}`}
                  accessibilityState={{ selected: isActive }}
                >
                  {item.icon}
                  <Text
                    className={`font-inter text-label-sm font-semibold ${
                      isActive ? 'text-primary-foreground' : 'text-text'
                    }`}
                    maxFontSizeMultiplier={1.15}
                  >
                    {item.label}
                  </Text>
                </AnimatedPressable>
              );
            }}
          />
        </FadeIn>
      </View>

      {/* Timeline list */}
      <View className="flex-1 px-screen-padding">
        {events.length === 0 ? (
          <View className="flex-1 justify-center">
            <EmptyState
              persona="patient"
              title="Your health timeline is empty"
              body="No appointments, vitals, or lab results recorded yet. Book your first appointment to get started."
            />
            <AnimatedPressable
              scale={0.96}
              className="mx-auto mt-6 h-11 items-center justify-center rounded-pill bg-primary px-6"
              onPress={() => router.push('/booking')}
              accessibilityRole="button"
              accessibilityLabel="Book an appointment"
            >
              <Text className="font-inter text-label-md font-semibold text-primary-foreground">
                Book Appointment
              </Text>
            </AnimatedPressable>
          </View>
        ) : filteredEvents.length === 0 ? (
          <View className="flex-1 justify-center">
            <EmptyState
              persona="patient"
              title="No events for this period"
              body={`No ${activeFilter === 'All' ? '' : activeFilter + ' '}events match your current filter.`}
            />
          </View>
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => `${item.kind}-${item.entity_id}`}
            renderItem={renderItem}
            renderSectionHeader={renderSectionHeader}
            stickySectionHeadersEnabled
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
            }
            contentContainerStyle={{ paddingBottom: 32 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function formatDistanceToNowCompat(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return format(new Date(timestamp), 'MMM d, yyyy');
}
