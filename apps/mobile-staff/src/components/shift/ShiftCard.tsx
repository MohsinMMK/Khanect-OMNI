import { View, Text, TouchableOpacity } from 'react-native';
import { Sun, Moon, Phone } from 'phosphor-react-native';
import type { Shift } from '@khanect/data-layer';
import { formatShiftTime } from '../../lib/shift/date';
import { getOvertimeBadge } from '../../lib/shift/overtime';

const shiftTypeBorderColors: Record<Shift['shift_type'], string> = {
  day: 'border-blue-500',
  night: 'border-purple-500',
  on_call: 'border-green-500',
};

const shiftTypeBgColors: Record<Shift['shift_type'], string> = {
  day: 'bg-blue-50',
  night: 'bg-purple-50',
  on_call: 'bg-green-50',
};

const shiftTypeIcons: Record<Shift['shift_type'], React.ReactNode> = {
  day: <Sun size={18} weight="fill" color="#3b82f6" />,
  night: <Moon size={18} weight="fill" color="#9333ea" />,
  on_call: <Phone size={18} weight="fill" color="#22c55e" />,
};

const statusBadgeColors: Record<Shift['status'], string> = {
  scheduled: 'bg-gray-100 text-gray-700',
  confirmed: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export interface ShiftCardProps {
  shift: Shift;
  onClockIn: (shiftId: string) => void;
  onClockOut: (shiftId: string) => void;
  weeklyHours: number;
}

export function ShiftCard({ shift, onClockIn, onClockOut, weeklyHours }: ShiftCardProps) {
  const canClockIn = shift.status === 'scheduled' || shift.status === 'confirmed';
  const canClockOut = shift.status === 'in_progress';
  const overtime = getOvertimeBadge(weeklyHours);

  return (
    <View
      className={`bg-white p-4 rounded-2xl border border-gray-200 border-l-4 ${shiftTypeBorderColors[shift.shift_type]} mb-3`}
    >
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-row items-center gap-2 flex-1">
          <View className={`w-8 h-8 rounded-full items-center justify-center ${shiftTypeBgColors[shift.shift_type]}`}>
            {shiftTypeIcons[shift.shift_type]}
          </View>
          <View className="flex-1">
            <Text className="text-gray-900 font-semibold" numberOfLines={1}>
              {shift.department_id ?? 'Unassigned Department'}
            </Text>
            <Text className="text-gray-500 text-sm">
              {formatShiftTime(shift.starts_at)} – {formatShiftTime(shift.ends_at)}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center gap-2">
          {overtime !== 'none' && (
            <View
              className={`px-2 py-1 rounded-full ${
                overtime === 'danger' ? 'bg-red-100' : 'bg-yellow-100'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  overtime === 'danger' ? 'text-red-700' : 'text-yellow-700'
                }`}
              >
                {overtime === 'danger' ? '>48h' : '>40h'}
              </Text>
            </View>
          )}
          <View className={`px-2 py-1 rounded-full ${statusBadgeColors[shift.status].split(' ')[0]}`}>
            <Text className={`text-xs font-semibold capitalize ${statusBadgeColors[shift.status].split(' ')[1]}`}>
              {shift.status.replace('_', ' ')}
            </Text>
          </View>
        </View>
      </View>

      {(canClockIn || canClockOut) && (
        <View className="flex-row gap-2 mt-2">
          {canClockIn && (
            <TouchableOpacity
              onPress={() => onClockIn(shift.id)}
              className="flex-1 bg-blue-500 rounded-xl py-2.5 items-center"
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Clock in for shift ${shift.id}`}
            >
              <Text className="text-white font-semibold text-sm">Clock In</Text>
            </TouchableOpacity>
          )}
          {canClockOut && (
            <TouchableOpacity
              onPress={() => onClockOut(shift.id)}
              className="flex-1 bg-green-500 rounded-xl py-2.5 items-center"
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Clock out for shift ${shift.id}`}
            >
              <Text className="text-white font-semibold text-sm">Clock Out</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}
