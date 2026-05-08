import { View, Text, TouchableOpacity } from 'react-native';
import type { Shift } from '@khanect/data-layer';
import { addDays, isSameDay, isSameMonth, startOfMonth } from '../../lib/shift/date';

interface MonthlyGridProps {
  shifts: Shift[];
  selectedMonth: Date;
  onSelectDay: (date: Date) => void;
  selectedDay: Date | null;
}

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const shiftTypeDotColors: Record<Shift['shift_type'], string> = {
  day: 'bg-blue-500',
  night: 'bg-purple-500',
  on_call: 'bg-green-500',
};

export function MonthlyGrid({ shifts, selectedMonth, onSelectDay, selectedDay }: MonthlyGridProps) {
  const firstDayOfMonth = startOfMonth(selectedMonth);
  const startDayOffset = firstDayOfMonth.getDay();
  const gridStart = addDays(firstDayOfMonth, -startDayOffset);
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const today = new Date();

  function getShiftsForDay(day: Date): Shift[] {
    return shifts.filter((s) => {
      const start = new Date(s.starts_at);
      return isSameDay(start, day);
    });
  }

  return (
    <View className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      {/* Week day headers */}
      <View className="flex-row border-b border-gray-100">
        {WEEK_DAYS.map((label) => (
          <View key={label} className="flex-1 py-2 items-center">
            <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {label}
            </Text>
          </View>
        ))}
      </View>

      {/* Grid cells */}
      <View className="flex-row flex-wrap">
        {days.map((day, idx) => {
          const inMonth = isSameMonth(day, selectedMonth);
          const isToday = isSameDay(day, today);
          const isSelected = selectedDay ? isSameDay(day, selectedDay) : false;
          const dayShifts = getShiftsForDay(day);
          const uniqueTypes = Array.from(new Set(dayShifts.map((s) => s.shift_type))).slice(0, 3);

          return (
            <TouchableOpacity
              key={idx}
              onPress={() => onSelectDay(day)}
              className={`w-[14.28%] aspect-square items-center justify-center border-b border-r border-gray-50 ${
                !inMonth ? 'bg-gray-50/50' : ''
              } ${isSelected ? 'bg-blue-50' : ''}`}
              activeOpacity={0.7}
            >
              <View
                className={`w-8 h-8 items-center justify-center rounded-full ${
                  isToday ? 'bg-blue-500' : ''
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    isToday
                      ? 'text-white'
                      : inMonth
                        ? 'text-gray-900'
                        : 'text-gray-400'
                  }`}
                >
                  {day.getDate()}
                </Text>
              </View>

              {/* Dot indicators */}
              {uniqueTypes.length > 0 && (
                <View className="flex-row gap-1 mt-1">
                  {uniqueTypes.map((type) => (
                    <View
                      key={type}
                      className={`w-1.5 h-1.5 rounded-full ${shiftTypeDotColors[type]}`}
                    />
                  ))}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
