import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CaretLeft, CaretRight } from 'phosphor-react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Shift } from '@khanect/data-layer';
import { EmptyState, ScreenHeader } from '@khanect/shared';
import { ScanHeaderIcon } from '../../components/ScanHeaderIcon';
import { ShiftCard } from '../../components/shift/ShiftCard';
import { MonthlyGrid } from '../../components/shift/MonthlyGrid';
import {
  addDays,
  addMonths,
  endOfWeek,
  formatShiftDate,
  isSameDay,
  startOfWeek,
  weekRange,
  monthRange,
  toIsoLocal,
} from '../../lib/shift/date';
import { calculateTotalHours } from '../../lib/shift/overtime';
import { mobileStaffTrpcClient } from '../../lib/trpc/client';

type CalendarView = 'week' | 'month';

function useShiftsQuery(from: Date, to: Date) {
  return useQuery({
    queryKey: ['shifts', 'list', from.toISOString(), to.toISOString()],
    queryFn: async () => {
      const res = await mobileStaffTrpcClient.mobile.shifts.list.query({
        from: toIsoLocal(from),
        to: toIsoLocal(to),
      });
      return res.data ?? [];
    },
    staleTime: 30_000,
  });
}

function useClockInMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await mobileStaffTrpcClient.mobile.shifts.clockIn.mutate({ id });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['shifts'] });
    },
  });
}

function useClockOutMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await mobileStaffTrpcClient.mobile.shifts.clockOut.mutate({ id });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['shifts'] });
    },
  });
}

interface DaySection {
  day: Date;
  label: string;
  shifts: Shift[];
}

export default function ScheduleScreen() {
  const [view, setView] = useState<CalendarView>('week');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const { from, to } = useMemo(() => {
    if (view === 'week') {
      return weekRange(selectedDay ?? anchorDate);
    }
    return monthRange(anchorDate);
  }, [view, anchorDate, selectedDay]);

  const {
    data: shifts = [],
    isLoading,
    isRefetching,
    refetch,
  } = useShiftsQuery(from, to);

  const clockIn = useClockInMutation();
  const clockOut = useClockOutMutation();

  const weeklyHours = useMemo(() => calculateTotalHours(shifts), [shifts]);

  const handleClockIn = useCallback(
    (shiftId: string) => {
      clockIn.mutate(shiftId);
    },
    [clockIn],
  );

  const handleClockOut = useCallback(
    (shiftId: string) => {
      clockOut.mutate(shiftId);
    },
    [clockOut],
  );

  const handlePrev = useCallback(() => {
    if (view === 'week') {
      setAnchorDate((prev) => addDays(prev, -7));
    } else {
      setAnchorDate((prev) => addMonths(prev, -1));
    }
    setSelectedDay(null);
  }, [view]);

  const handleNext = useCallback(() => {
    if (view === 'week') {
      setAnchorDate((prev) => addDays(prev, 7));
    } else {
      setAnchorDate((prev) => addMonths(prev, 1));
    }
    setSelectedDay(null);
  }, [view]);

  const handleToday = useCallback(() => {
    setAnchorDate(new Date());
    setSelectedDay(null);
  }, []);

  const handleSelectDay = useCallback(
    (day: Date) => {
      setSelectedDay(day);
      setView('week');
      setAnchorDate(day);
    },
    [],
  );

  const formatRangeLabel = useMemo(() => {
    if (view === 'week') {
      const start = startOfWeek(selectedDay ?? anchorDate);
      const end = endOfWeek(selectedDay ?? anchorDate);
      const sameMonth = start.getMonth() === end.getMonth();
      const startStr = start.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
      });
      const endStr = end.toLocaleDateString([], {
        month: sameMonth ? undefined : 'short',
        day: 'numeric',
      });
      return `${startStr} – ${endStr}`;
    }
    return anchorDate.toLocaleDateString([], { month: 'long', year: 'numeric' });
  }, [view, anchorDate, selectedDay]);

  const daySections: DaySection[] = useMemo(() => {
    const weekStart = startOfWeek(selectedDay ?? anchorDate);
    const sections: DaySection[] = [];
    for (let i = 0; i < 7; i++) {
      const day = addDays(weekStart, i);
      const dayShifts = shifts.filter((s) => isSameDay(new Date(s.starts_at), day));
      sections.push({
        day,
        label: formatShiftDate(day.toISOString()),
        shifts: dayShifts,
      });
    }
    return sections;
  }, [shifts, anchorDate, selectedDay]);

  const flatListData = useMemo(() => {
    const items: Array<{ type: 'header'; label: string } | { type: 'shift'; shift: Shift }> = [];
    for (const section of daySections) {
      items.push({ type: 'header', label: section.label });
      for (const shift of section.shifts) {
        items.push({ type: 'shift', shift });
      }
    }
    return items;
  }, [daySections]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <FlatList
        className="flex-1 px-4"
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
        data={flatListData}
        keyExtractor={(item, index) =>
          item.type === 'header' ? `header-${index}` : item.shift.id
        }
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />
        }
        ListHeaderComponent={
          <View className="mb-4">
            <View className="flex-row justify-between items-center mb-2">
              <ScreenHeader persona="staff" title="My Shifts" />
              <ScanHeaderIcon />
            </View>

            {/* View toggle + navigation */}
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row bg-white rounded-xl border border-gray-200 overflow-hidden">
                <TouchableOpacity
                  onPress={() => setView('week')}
                  className={`px-4 py-2 ${view === 'week' ? 'bg-blue-500' : ''}`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      view === 'week' ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    Week
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setView('month')}
                  className={`px-4 py-2 ${view === 'month' ? 'bg-blue-500' : ''}`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      view === 'month' ? 'text-white' : 'text-gray-700'
                    }`}
                  >
                    Month
                  </Text>
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center gap-2">
                <TouchableOpacity
                  onPress={handleToday}
                  className="px-3 py-2 rounded-xl border border-gray-200 bg-white"
                >
                  <Text className="text-sm font-semibold text-gray-700">Today</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handlePrev}
                  className="w-9 h-9 rounded-xl border border-gray-200 bg-white items-center justify-center"
                >
                  <CaretLeft size={18} color="#374151" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleNext}
                  className="w-9 h-9 rounded-xl border border-gray-200 bg-white items-center justify-center"
                >
                  <CaretRight size={18} color="#374151" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Range label */}
            <Text className="text-sm font-medium text-gray-900 mb-3">
              {formatRangeLabel}
            </Text>

            {/* Overtime badge */}
            {weeklyHours > 40 && (
              <View
                className={`rounded-xl px-3 py-2 mb-3 ${
                  weeklyHours > 48 ? 'bg-red-100' : 'bg-yellow-100'
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    weeklyHours > 48 ? 'text-red-700' : 'text-yellow-700'
                  }`}
                >
                  {weeklyHours > 48
                    ? `Overtime alert: ${weeklyHours}h this week (max 48h)`
                    : `Approaching limit: ${weeklyHours}h this week`}
                </Text>
              </View>
            )}

            {/* Monthly grid */}
            {view === 'month' && (
              <MonthlyGrid
                shifts={shifts}
                selectedMonth={anchorDate}
                onSelectDay={handleSelectDay}
                selectedDay={selectedDay}
              />
            )}
          </View>
        }
        renderItem={({ item }) => {
          if (item.type === 'header') {
            return (
              <Text className="text-xs font-semibold uppercase tracking-wider text-gray-500 mt-4 mb-2">
                {item.label}
              </Text>
            );
          }
          return (
            <ShiftCard
              shift={item.shift}
              onClockIn={handleClockIn}
              onClockOut={handleClockOut}
              weeklyHours={weeklyHours}
            />
          );
        }}
        ListEmptyComponent={
          isLoading ? (
            <View className="items-center py-8">
              <Text className="text-gray-500">Loading shifts...</Text>
            </View>
          ) : (
            <EmptyState
              persona="staff"
              title="No shifts scheduled"
              body={`No shifts found for ${formatRangeLabel.toLowerCase()}`}
            />
          )
        }
      />
    </SafeAreaView>
  );
}
