import { View, Text, TouchableOpacity } from 'react-native';
import { Calendar, MapPin, User } from 'lucide-react-native';
import type { BookingPayload } from '../../types/voice';

interface BookingConfirmationProps {
  booking: BookingPayload;
  onConfirm: () => void;
  onCancel: () => void;
}

export function BookingConfirmation({
  booking,
  onConfirm,
  onCancel,
}: BookingConfirmationProps) {
  return (
    <View className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 shadow-lg">
      <Text className="text-lg font-bold text-gray-900 mb-4">
        Confirm Appointment
      </Text>

      <View className="gap-3 mb-6">
        <View className="flex-row items-center gap-3">
          <User color="#6b7280" size={20} />
          <View>
            <Text className="text-base font-semibold text-gray-900">
              {booking.doctorName}
            </Text>
            <Text className="text-sm text-gray-500">{booking.department}</Text>
          </View>
        </View>

        <View className="flex-row items-center gap-3">
          <Calendar color="#6b7280" size={20} />
          <Text className="text-base text-gray-700">{booking.dateTime}</Text>
        </View>

        {booking.location && (
          <View className="flex-row items-center gap-3">
            <MapPin color="#6b7280" size={20} />
            <Text className="text-base text-gray-700">{booking.location}</Text>
          </View>
        )}
      </View>

      <View className="flex-row gap-3">
        <TouchableOpacity
          className="flex-1 bg-gray-100 rounded-xl py-3 items-center"
          onPress={onCancel}
        >
          <Text className="text-base font-semibold text-gray-700">Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-primary-600 rounded-xl py-3 items-center"
          onPress={onConfirm}
        >
          <Text className="text-base font-semibold text-white">Confirm</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
