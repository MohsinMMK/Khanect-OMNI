import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { format, isAfter, subDays } from 'date-fns';
import {
  Heart,
  Thermometer,
  Wind,
  Drop,
  Activity,
  CaretDown,
  CaretUp,
  CalendarBlank,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getMyVitals, type Vital } from '../../../lib/api/patient-self';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';
import { useHaptics } from '../../../hooks/useHaptics';
import { Card } from '../../../components/ui/Card';
import { AnimatedPressable } from '../../../components/animations/AnimatedPressable';
import { FadeIn, SkeletonCard } from '../../../components/animations';
import { OfflineBanner } from '../../../components/feedback/OfflineBanner';
import { SparklineChart } from '../../../components/vitals/SparklineChart';
import { BpChart } from '../../../components/vitals/BpChart';
import { colors } from '../../../constants/colors';

type Timeframe = 'D' | 'W' | 'M' | '3M' | '6M' | 'Y' | 'All';

const TIMEFRAMES: { key: Timeframe; label: string; days: number | null }[] = [
  { key: 'D', label: 'D', days: 1 },
  { key: 'W', label: 'W', days: 7 },
  { key: 'M', label: 'M', days: 30 },
  { key: '3M', label: '3M', days: 90 },
  { key: '6M', label: '6M', days: 180 },
  { key: 'Y', label: 'Y', days: 365 },
  { key: 'All', label: 'All', days: null },
];

function filterByTimeframe(vitals: Vital[], tf: Timeframe): Vital[] {
  const days = TIMEFRAMES.find((t) => t.key === tf)?.days;
  if (days == null) return vitals;
  const cutoff = subDays(new Date(), days);
  return vitals.filter((v) => isAfter(new Date(v.recorded_at), cutoff));
}

function lastValue<T>(arr: T[]): T | undefined {
  return arr[arr.length - 1];
}

interface VitalSectionProps {
  title: string;
  icon: React.ReactNode;
  values: number[];
  labels: string[];
  unit: string;
  color: string;
  lastRecorded: Vital | undefined;
  expanded: boolean;
  onToggle: () => void;
}

function VitalSection({
  title,
  icon,
  values,
  labels,
  unit,
  color,
  lastRecorded,
  expanded,
  onToggle,
}: VitalSectionProps) {
  const hasData = values.length > 0;

  return (
    <AnimatedPressable
      scale={0.98}
      hapticStyle="light"
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityLabel={`${title} section`}
    >
      <Card className="rounded-xl border-border bg-surface">
        <View className="gap-3">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2.5">
              <View
                className="h-9 w-9 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${color}15` }}
              >
                {icon}
              </View>
              <Text className="font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
                {title}
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              {hasData ? (
                <Text className="font-inter text-body-sm text-text-muted">
                  {lastValue(values)} {unit}
                </Text>
              ) : (
                <Text className="font-inter text-body-sm text-text-muted">—</Text>
              )}
              {expanded ? (
                <CaretUp size={14} color={colors.iconMuted} />
              ) : (
                <CaretDown size={14} color={colors.iconMuted} />
              )}
            </View>
          </View>

          {/* Sparkline */}
          {hasData ? (
            <View className="items-center">
              <SparklineChart
                data={values}
                width={280}
                height={80}
                color={color}
                strokeWidth={2.5}
                fillArea
                fillColor={`${color}15`}
              />
            </View>
          ) : (
            <View className="h-20 items-center justify-center rounded-lg bg-surface-muted">
              <Text className="font-inter text-body-sm text-text-muted">No data</Text>
            </View>
          )}

          {/* Last recorded */}
          {lastRecorded && (
            <View className="flex-row items-center gap-1.5">
              <CalendarBlank size={12} color={colors.iconMuted} />
              <Text className="font-inter text-body-xs text-text-muted">
                Last: {format(new Date(lastRecorded.recorded_at), 'MMM d, yyyy h:mm a')}
              </Text>
            </View>
          )}

          {/* Expanded details */}
          {expanded && hasData && (
            <View className="mt-1 gap-2 rounded-lg bg-surface-muted p-3">
              <Text className="font-inter text-label-sm font-semibold text-text">History</Text>
              {values
                .slice()
                .reverse()
                .slice(0, 10)
                .map((val, i) => (
                  <View key={i} className="flex-row justify-between">
                    <Text className="font-inter text-body-sm text-text-muted">
                      {format(new Date(labels[labels.length - 1 - i]), 'MMM d, yyyy')}
                    </Text>
                    <Text className="font-inter text-body-sm font-semibold text-text">
                      {val} {unit}
                    </Text>
                  </View>
                ))}
            </View>
          )}
        </View>
      </Card>
    </AnimatedPressable>
  );
}

export default function VitalsScreen() {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const haptics = useHaptics();

  const [vitals, setVitals] = useState<Vital[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeframe, setTimeframe] = useState<Timeframe>('M');
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredVitals = useMemo(
    () => filterByTimeframe(vitals, timeframe),
    [vitals, timeframe]
  );

  const loadVitals = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMyVitals();
      setVitals(data);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load vitals';
      setError(msg);
      console.error('Vitals load error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVitals();
  }, [loadVitals]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadVitals();
    } finally {
      setRefreshing(false);
    }
  }, [loadVitals]);

  const toggleSection = useCallback(
    (key: string) => {
      haptics.light();
      setExpandedSection((prev) => (prev === key ? null : key));
    },
    [haptics]
  );

  // Derived data for charts
  const bpVitals = useMemo(
    () =>
      filteredVitals
        .filter((v) => v.systolic_bp != null && v.diastolic_bp != null)
        .sort((a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime()),
    [filteredVitals]
  );

  const pulseValues = useMemo(
    () => filteredVitals.filter((v) => v.pulse_bpm != null).map((v) => v.pulse_bpm!),
    [filteredVitals]
  );
  const pulseLabels = useMemo(
    () => filteredVitals.filter((v) => v.pulse_bpm != null).map((v) => v.recorded_at),
    [filteredVitals]
  );
  const lastPulse = useMemo(
    () => filteredVitals.find((v) => v.pulse_bpm != null),
    [filteredVitals]
  );

  const tempValues = useMemo(
    () => filteredVitals.filter((v) => v.temperature_c != null).map((v) => v.temperature_c!),
    [filteredVitals]
  );
  const tempLabels = useMemo(
    () => filteredVitals.filter((v) => v.temperature_c != null).map((v) => v.recorded_at),
    [filteredVitals]
  );
  const lastTemp = useMemo(
    () => filteredVitals.find((v) => v.temperature_c != null),
    [filteredVitals]
  );

  const spo2Values = useMemo(
    () =>
      filteredVitals.filter((v) => v.oxygen_saturation_pct != null).map((v) => v.oxygen_saturation_pct!),
    [filteredVitals]
  );
  const spo2Labels = useMemo(
    () => filteredVitals.filter((v) => v.oxygen_saturation_pct != null).map((v) => v.recorded_at),
    [filteredVitals]
  );
  const lastSpo2 = useMemo(
    () => filteredVitals.find((v) => v.oxygen_saturation_pct != null),
    [filteredVitals]
  );

  const respValues = useMemo(
    () =>
      filteredVitals.filter((v) => v.respiratory_rate_bpm != null).map((v) => v.respiratory_rate_bpm!),
    [filteredVitals]
  );
  const respLabels = useMemo(
    () => filteredVitals.filter((v) => v.respiratory_rate_bpm != null).map((v) => v.recorded_at),
    [filteredVitals]
  );
  const lastResp = useMemo(
    () => filteredVitals.find((v) => v.respiratory_rate_bpm != null),
    [filteredVitals]
  );

  // Empty states
  const hasAnyVitals = vitals.length > 0;
  const hasDataInTimeframe = filteredVitals.length > 0;

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {isOffline ? <OfflineBanner /> : null}

      <ScrollView
        className="flex-1 px-screen-padding"
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 116, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* Header */}
        <FadeIn delay={0}>
          <View>
            <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.2}>
              Track your health
            </Text>
            <Text className="mt-1 font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25}>
              Vitals
            </Text>
          </View>
        </FadeIn>

        {/* Last synced */}
        {isOffline && lastSyncedAt && (
          <FadeIn delay={30}>
            <View className="rounded-lg bg-surface-muted px-3 py-2">
              <Text className="font-inter text-body-xs text-text-muted">
                Last synced: {format(new Date(lastSyncedAt), 'MMM d, yyyy h:mm a')}
              </Text>
            </View>
          </FadeIn>
        )}

        {/* Timeframe selector */}
        <FadeIn delay={50}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {TIMEFRAMES.map((tf) => {
              const isActive = timeframe === tf.key;
              return (
                <AnimatedPressable
                  key={tf.key}
                  onPress={() => {
                    haptics.light();
                    setTimeframe(tf.key);
                  }}
                  scale={0.96}
                  hapticStyle="light"
                  className={`rounded-pill px-4 py-2.5 ${
                    isActive ? 'bg-primary' : 'border border-border bg-surface'
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel={`Timeframe ${tf.label}`}
                  accessibilityState={{ selected: isActive }}
                >
                  <Text
                    className={`font-inter text-label-sm font-semibold ${
                      isActive ? 'text-primary-foreground' : 'text-text'
                    }`}
                    maxFontSizeMultiplier={1.15}
                  >
                    {tf.label}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </ScrollView>
        </FadeIn>

        {/* Loading state */}
        {isLoading ? (
          <FadeIn delay={80}>
            <View className="gap-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </View>
          </FadeIn>
        ) : !hasAnyVitals ? (
          /* Zero vitals empty state */
          <FadeIn delay={80}>
            <View className="items-center gap-4 rounded-xl border border-border bg-surface p-8">
              <View className="h-16 w-16 items-center justify-center rounded-full bg-surface-muted">
                <Activity size={28} color={colors.iconMuted} />
              </View>
              <View className="items-center gap-1">
                <Text className="font-inter text-title-lg font-bold text-text" maxFontSizeMultiplier={1.2}>
                  No vitals recorded yet
                </Text>
                <Text className="text-center font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                  Your vitals will appear here after your first check-up.
                </Text>
              </View>
              <AnimatedPressable
                scale={0.96}
                hapticStyle="light"
                onPress={() => router.push('/booking')}
                className="mt-2 h-11 items-center justify-center rounded-pill bg-primary px-6"
                accessibilityRole="button"
                accessibilityLabel="Book appointment"
              >
                <Text className="font-inter text-label-md font-semibold text-primary-foreground">
                  Book appointment
                </Text>
              </AnimatedPressable>
            </View>
          </FadeIn>
        ) : !hasDataInTimeframe ? (
          /* No data in selected timeframe */
          <FadeIn delay={80}>
            <View className="items-center gap-3 rounded-xl border border-border bg-surface p-8">
              <Activity size={28} color={colors.iconMuted} />
              <Text className="font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
                No data for this period
              </Text>
              <Text className="text-center font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                Try selecting a wider time range to see your vitals history.
              </Text>
              <AnimatedPressable
                scale={0.96}
                hapticStyle="light"
                onPress={() => setTimeframe('All')}
                className="mt-1 h-11 items-center justify-center rounded-pill bg-primary px-6"
                accessibilityRole="button"
                accessibilityLabel="Show all time"
              >
                <Text className="font-inter text-label-md font-semibold text-primary-foreground">
                  Show all time
                </Text>
              </AnimatedPressable>
            </View>
          </FadeIn>
        ) : (
          /* Vitals content */
          <View className="gap-3">
            {/* BP Chart */}
            {bpVitals.length >= 2 && (
              <FadeIn delay={80}>
                <Card className="rounded-xl border-border bg-surface">
                  <View className="gap-3">
                    <View className="flex-row items-center gap-2.5">
                      <View
                        className="h-9 w-9 items-center justify-center rounded-lg"
                        style={{ backgroundColor: '#ef444415' }}
                      >
                        <Heart size={20} color="#ef4444" weight="fill" />
                      </View>
                      <Text
                        className="font-inter text-title-md font-semibold text-text"
                        maxFontSizeMultiplier={1.2}
                      >
                        Blood Pressure
                      </Text>
                    </View>
                    <View className="items-center">
                      <BpChart vitals={bpVitals} width={300} height={160} />
                    </View>
                    {lastValue(bpVitals) && (
                      <View className="flex-row items-center gap-1.5">
                        <CalendarBlank size={12} color={colors.iconMuted} />
                        <Text className="font-inter text-body-xs text-text-muted">
                          Last: {format(new Date(lastValue(bpVitals)!.recorded_at), 'MMM d, yyyy h:mm a')}
                        </Text>
                      </View>
                    )}
                  </View>
                </Card>
              </FadeIn>
            )}

            {/* Pulse */}
            {pulseValues.length > 0 && (
              <FadeIn delay={110}>
                <VitalSection
                  title="Pulse"
                  icon={<Heart size={20} color="#ef4444" weight="fill" />}
                  values={pulseValues}
                  labels={pulseLabels}
                  unit="bpm"
                  color="#ef4444"
                  lastRecorded={lastPulse}
                  expanded={expandedSection === 'pulse'}
                  onToggle={() => toggleSection('pulse')}
                />
              </FadeIn>
            )}

            {/* Temperature */}
            {tempValues.length > 0 && (
              <FadeIn delay={140}>
                <VitalSection
                  title="Temperature"
                  icon={<Thermometer size={20} color="#f59e0b" weight="fill" />}
                  values={tempValues}
                  labels={tempLabels}
                  unit="°C"
                  color="#f59e0b"
                  lastRecorded={lastTemp}
                  expanded={expandedSection === 'temp'}
                  onToggle={() => toggleSection('temp')}
                />
              </FadeIn>
            )}

            {/* SpO2 */}
            {spo2Values.length > 0 && (
              <FadeIn delay={170}>
                <VitalSection
                  title="Oxygen Saturation"
                  icon={<Drop size={20} color="#3b82f6" weight="fill" />}
                  values={spo2Values}
                  labels={spo2Labels}
                  unit="%"
                  color="#3b82f6"
                  lastRecorded={lastSpo2}
                  expanded={expandedSection === 'spo2'}
                  onToggle={() => toggleSection('spo2')}
                />
              </FadeIn>
            )}

            {/* Respiratory Rate */}
            {respValues.length > 0 && (
              <FadeIn delay={200}>
                <VitalSection
                  title="Respiratory Rate"
                  icon={<Wind size={20} color="#10b981" weight="fill" />}
                  values={respValues}
                  labels={respLabels}
                  unit="bpm"
                  color="#10b981"
                  lastRecorded={lastResp}
                  expanded={expandedSection === 'resp'}
                  onToggle={() => toggleSection('resp')}
                />
              </FadeIn>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
