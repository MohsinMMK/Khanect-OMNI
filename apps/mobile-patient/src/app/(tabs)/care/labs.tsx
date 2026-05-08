import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { format, isAfter, isBefore, startOfDay, subDays } from 'date-fns';
import { Flask, CaretDown, CaretUp, Info } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../../constants/colors';
import { Card } from '../../../components/ui/Card';
import { AnimatedPressable } from '../../../components/animations/AnimatedPressable';
import { FadeIn, StaggerContainer, SkeletonCard } from '../../../components/animations';
import { LabResultBar } from '../../../components/labs/LabResultBar';
import { getMyLabResults, type LabResult } from '../../../lib/api/patient-self';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';

type Timeframe = 'D' | 'W' | 'M' | '3M' | '6M' | 'Y' | 'All';

const TIMEFRAMES: { key: Timeframe; label: string; days: number }[] = [
  { key: 'D', label: 'D', days: 1 },
  { key: 'W', label: 'W', days: 7 },
  { key: 'M', label: 'M', days: 30 },
  { key: '3M', label: '3M', days: 90 },
  { key: '6M', label: '6M', days: 180 },
  { key: 'Y', label: 'Y', days: 365 },
  { key: 'All', label: 'All', days: 0 },
];

interface LabGroup {
  monthKey: string;
  labs: LabResult[];
}

function parseNumericValue(value: string): number | null {
  const cleaned = value.replace(/[^0-9.\-]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function filterByTimeframe(labs: LabResult[], timeframe: Timeframe): LabResult[] {
  if (timeframe === 'All') return labs;
  const entry = TIMEFRAMES.find((t) => t.key === timeframe);
  if (!entry) return labs;
  const cutoff = startOfDay(subDays(new Date(), entry.days));
  return labs.filter((lab) => isAfter(new Date(lab.resulted_at), cutoff));
}

function groupByMonth(labs: LabResult[]): LabGroup[] {
  const map = new Map<string, LabResult[]>();
  for (const lab of labs) {
    const key = format(new Date(lab.resulted_at), 'MMMM yyyy');
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(lab);
  }
  return Array.from(map.entries()).map(([monthKey, labs]) => ({ monthKey, labs }));
}

function LabRow({ lab, isExpanded, onToggle }: { lab: LabResult; isExpanded: boolean; onToggle: () => void }) {
  const numericValue = parseNumericValue(lab.result_value ?? '');

  return (
    <AnimatedPressable
      scale={0.98}
      hapticStyle="light"
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityLabel={`${lab.test_name}: ${lab.result_value}`}
    >
      <Card className="rounded-xl border-border bg-surface">
        <View className="gap-3">
          {/* Header */}
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-row items-center gap-3 flex-1">
              <View className="h-10 w-10 items-center justify-center rounded-pill bg-surface-muted">
                <Flask size={20} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
                  {lab.test_name}
                </Text>
                <Text className="font-inter text-body-xs text-text-muted" maxFontSizeMultiplier={1.15}>
                  {format(new Date(lab.resulted_at), 'MMM d, yyyy')}
                </Text>
              </View>
            </View>
            {isExpanded ? (
              <CaretUp size={18} color={colors.iconMuted} />
            ) : (
              <CaretDown size={18} color={colors.iconMuted} />
            )}
          </View>

          {/* Bar or value */}
          {numericValue !== null ? (
            <LabResultBar
              value={numericValue}
              min={lab.reference_range_min ?? undefined}
              max={lab.reference_range_max ?? undefined}
              unit={lab.unit ?? undefined}
            />
          ) : (
            <View className="gap-1">
              <Text className="font-inter text-headline-md font-bold text-text" maxFontSizeMultiplier={1.2}>
                {lab.result_value}
              </Text>
              {lab.unit ? (
                <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.15}>
                  {lab.unit}
                </Text>
              ) : null}
            </View>
          )}

          {/* Expanded details */}
          {isExpanded ? (
            <View className="mt-2 gap-2 rounded-xl bg-surface-muted p-3">
              <DetailRow label="Test" value={lab.test_name} />
              <DetailRow label="Result" value={`${lab.result_value} ${lab.unit || ''}`.trim()} />
              {lab.reference_range ? (
                <DetailRow label="Reference range" value={lab.reference_range} />
              ) : (
                <DetailRow label="Reference range" value="Not available" />
              )}
              <DetailRow label="Date" value={format(new Date(lab.resulted_at), 'MMMM d, yyyy')} />
              {lab.interpretation ? (
                <DetailRow label="Interpretation" value={lab.interpretation} />
              ) : null}
            </View>
          ) : null}
        </View>
      </Card>
    </AnimatedPressable>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between gap-4">
      <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.15}>
        {label}
      </Text>
      <Text className="flex-1 text-right font-inter text-body-sm font-medium text-text" maxFontSizeMultiplier={1.15}>
        {value}
      </Text>
    </View>
  );
}

function EmptyLabs({ timeframe }: { timeframe: Timeframe }) {
  return (
    <View className="items-center gap-4 rounded-xl border border-border bg-surface p-8">
      <View className="h-16 w-16 items-center justify-center rounded-pill bg-surface-muted">
        <Flask size={32} color={colors.iconMuted} />
      </View>
      <Text className="text-center font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
        {timeframe === 'All' ? 'No lab results yet' : 'No lab results for this period'}
      </Text>
      <Text className="text-center font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
        {timeframe === 'All'
          ? 'Your lab results will appear here once they are available.'
          : 'Try selecting a different timeframe to see older results.'}
      </Text>
    </View>
  );
}

export default function LabsScreen() {
  const { isOffline } = useNetworkStatus();
  const [labs, setLabs] = useState<LabResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeframe, setTimeframe] = useState<Timeframe>('3M');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadLabs = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getMyLabResults();
      setLabs(data);
    } catch (err) {
      console.error('Failed to load lab results:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLabs();
  }, [loadLabs]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadLabs();
    } finally {
      setRefreshing(false);
    }
  }, [loadLabs]);

  const filteredLabs = useMemo(() => filterByTimeframe(labs, timeframe), [labs, timeframe]);
  const groupedLabs = useMemo(() => groupByMonth(filteredLabs), [filteredLabs]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        className="flex-1 px-screen-padding"
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 116, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Header */}
        <FadeIn delay={0}>
          <View>
            <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.2}>
              Your diagnostic history
            </Text>
            <Text className="mt-1 font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25}>
              Lab Results
            </Text>
          </View>
        </FadeIn>

        {/* Timeframe selector */}
        <FadeIn delay={40}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {TIMEFRAMES.map((t) => {
              const isActive = timeframe === t.key;
              return (
                <AnimatedPressable
                  key={t.key}
                  scale={0.94}
                  hapticStyle="light"
                  onPress={() => setTimeframe(t.key)}
                  className={`rounded-pill px-4 py-2.5 ${
                    isActive ? 'bg-primary' : 'border border-border bg-surface'
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by ${t.label}`}
                  accessibilityState={{ selected: isActive }}
                >
                  <Text
                    className={`font-inter text-label-sm font-semibold ${
                      isActive ? 'text-primary-foreground' : 'text-text'
                    }`}
                    maxFontSizeMultiplier={1.15}
                  >
                    {t.label}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </ScrollView>
        </FadeIn>

        {/* Lab list */}
        {isLoading ? (
          <StaggerContainer staggerDelay={100}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </StaggerContainer>
        ) : filteredLabs.length === 0 ? (
          <FadeIn delay={80}>
            <EmptyLabs timeframe={timeframe} />
          </FadeIn>
        ) : (
          <View className="gap-4">
            {groupedLabs.map((group, groupIndex) => (
              <View key={group.monthKey} className="gap-3">
                <FadeIn delay={groupIndex * 60}>
                  <Text
                    className="font-inter text-label-sm font-semibold uppercase tracking-wide text-text-muted"
                    maxFontSizeMultiplier={1.15}
                  >
                    {group.monthKey}
                  </Text>
                </FadeIn>
                <View className="gap-3">
                  {group.labs.map((lab, labIndex) => (
                    <FadeIn key={lab.id} delay={groupIndex * 60 + labIndex * 40}>
                      <LabRow
                        lab={lab}
                        isExpanded={expandedId === lab.id}
                        onToggle={() => toggleExpand(lab.id)}
                      />
                    </FadeIn>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Disclaimer */}
        <FadeIn delay={120}>
          <View className="flex-row items-start gap-2 rounded-xl border border-border bg-surface p-4">
            <Info size={18} color={colors.iconMuted} style={{ marginTop: 2 }} />
            <Text className="flex-1 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
              Reference ranges are general guidelines only. Consult your doctor for interpretation.
            </Text>
          </View>
        </FadeIn>
      </ScrollView>
    </SafeAreaView>
  );
}
