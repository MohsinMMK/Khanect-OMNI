import { colors } from '../../constants/colors';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { Calendar, MapPin, User } from 'phosphor-react-native';
import { voiceAnalytics } from '../../lib/analytics/voice';
import { VoiceErrorType, createVoiceError, reportVoiceError } from '../../lib/errors';
import type { BookingPayload } from '../../types/voice';

interface BookingConfirmationProps {
  booking: BookingPayload;
  onConfirm: () => void;
  onCancel: () => void;
}

const bookingConfirmationShadowStyle =
  Platform.OS === 'web'
    ? { boxShadow: '0px -8px 20px rgba(15, 23, 42, 0.12)' }
    : {
        shadowColor: colors.ink,
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.12,
        shadowRadius: 20,
        elevation: 10,
      };

export function BookingConfirmation({
  booking,
  onConfirm,
  onCancel,
}: BookingConfirmationProps) {
  const handleConfirm = () => {
    try {
      // Track booking confirmation
      voiceAnalytics.trackBookingConfirmed();
      onConfirm();
    } catch (error) {
      // Report error to analytics but don't block user
      reportVoiceError(
        createVoiceError(
          VoiceErrorType.UNKNOWN_ERROR,
          'Booking confirmation failed',
          error instanceof Error ? error : undefined
        )
      );
      onConfirm();
    }
  };

  const handleCancel = () => {
    try {
      onCancel();
    } catch (error) {
      reportVoiceError(
        createVoiceError(
          VoiceErrorType.UNKNOWN_ERROR,
          'Booking cancellation failed',
          error instanceof Error ? error : undefined
        )
      );
      onCancel();
    }
  };
  return (
    <View
      className="absolute bottom-0 left-0 right-0 rounded-t-3xl bg-white p-6"
      style={bookingConfirmationShadowStyle}
    >
      <Text className="text-lg font-bold text-gray-900 mb-4">
        Confirm Appointment
      </Text>

      <View className="gap-3 mb-6">
        <View className="flex-row items-center gap-3">
          <User color={colors.mutedForeground} size={20} />
          <View>
            <Text className="text-base font-semibold text-gray-900">
              {booking.doctorName}
            </Text>
            <Text className="text-sm text-gray-500">{booking.department}</Text>
          </View>
        </View>

        <View className="flex-row items-center gap-3">
          <Calendar color={colors.mutedForeground} size={20} />
          <Text className="text-base text-gray-700">{booking.dateTime}</Text>
        </View>

        {booking.location && (
          <View className="flex-row items-center gap-3">
            <MapPin color={colors.mutedForeground} size={20} />
            <Text className="text-base text-gray-700">{booking.location}</Text>
          </View>
        )}
      </View>

      <View className="flex-row gap-3">
        <TouchableOpacity
          className="flex-1 bg-gray-100 rounded-xl py-3 items-center"
          onPress={handleCancel}
        >
          <Text className="text-base font-semibold text-gray-700">Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-primary rounded-xl py-3 items-center"
          onPress={handleConfirm}
        >
          <Text className="text-base font-semibold text-white">Confirm</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
