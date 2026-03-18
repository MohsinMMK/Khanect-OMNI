import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Phone, Mic, MicOff } from 'lucide-react-native';
import { useVoice } from '../contexts/VoiceContext';
import { BookingConfirmation } from '../components/voice/BookingConfirmation';

const STATE_LABELS: Record<string, string> = {
  idle: 'Ready',
  listening: 'Listening...',
  processing: 'Processing...',
  responding: 'Responding...',
  error: 'Error',
};

const STATE_COLORS: Record<string, string> = {
  idle: 'bg-gray-400',
  listening: 'bg-green-500',
  processing: 'bg-yellow-500',
  responding: 'bg-blue-500',
  error: 'bg-red-500',
};

export default function VoiceCallScreen() {
  const router = useRouter();
  const {
    sessionState,
    connectionState,
    disconnect,
    error: voiceError,
    booking,
    transcript,
  } = useVoice();

  const handleEndCall = () => {
    disconnect();
    router.back();
  };

  const handleBookingConfirm = () => {
    // The agent handles confirmation via data channel;
    // the UI just dismisses the overlay.
  };

  const handleBookingCancel = () => {
    // The agent handles cancellation via data channel.
  };

  const isActive = connectionState !== 'disconnected';
  const stateLabel = STATE_LABELS[sessionState] || sessionState;
  const stateColor = STATE_COLORS[sessionState] || 'bg-gray-400';

  return (
    <SafeAreaView className="flex-1 bg-gray-900">
      <View className="flex-1 items-center justify-center px-6">
        {/* Status indicator */}
        <View className="items-center mb-8">
          <View
            className={`w-32 h-32 rounded-full items-center justify-center ${stateColor}`}
          >
            {sessionState === 'listening' ? (
              <Mic color="white" size={48} />
            ) : (
              <MicOff color="white" size={48} />
            )}
          </View>
          <Text className="text-white text-xl font-semibold mt-6">
            {stateLabel}
          </Text>
          {connectionState === 'connecting' && (
            <Text className="text-gray-400 text-sm mt-2">
              Connecting to voice assistant...
            </Text>
          )}
        </View>

        {/* Transcript display */}
        {transcript ? (
          <View className="bg-gray-800 rounded-2xl p-4 w-full mb-8">
            <Text className="text-gray-300 text-base text-center">
              {transcript}
            </Text>
          </View>
        ) : null}

        {/* Error display */}
        {voiceError && (
          <View className="bg-red-900/50 rounded-2xl p-4 w-full mb-8">
            <Text className="text-red-300 text-sm text-center">
              {voiceError.message}
            </Text>
          </View>
        )}

        {/* End call button */}
        {isActive && (
          <TouchableOpacity
            className="w-16 h-16 rounded-full bg-red-600 items-center justify-center"
            onPress={handleEndCall}
            accessibilityLabel="End voice call"
            accessibilityRole="button"
          >
            <Phone color="white" size={28} />
          </TouchableOpacity>
        )}
      </View>

      {/* Booking confirmation overlay */}
      {booking && (
        <BookingConfirmation
          booking={booking}
          onConfirm={handleBookingConfirm}
          onCancel={handleBookingCancel}
        />
      )}
    </SafeAreaView>
  );
}
