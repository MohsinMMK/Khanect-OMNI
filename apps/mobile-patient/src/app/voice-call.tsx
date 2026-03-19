import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Phone, Mic, MicOff } from 'lucide-react-native';
import { useVoice } from '../contexts/VoiceContext';
import { voiceAnalytics } from '../lib/analytics/voice';
import { BookingConfirmation } from '../components/voice/BookingConfirmation';
import { EmergencyButton } from '../components/voice/EmergencyButton';
import { EscalationButton } from '../components/voice/EscalationButton';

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
  const sessionStartTimeRef = useRef<number | null>(null);
  const hasTrackedStartRef = useRef(false);
  const {
    language,
    escalationData,
    sessionState,
    connectionState,
    disconnect,
    error: voiceError,
    booking,
    transcript,
    // Emergency state
    emergencyState,
    emergencyProgress,
    handleEmergencyLongPressStart,
    handleEmergencyLongPressEnd,
    handleEscalationMessage,
  } = useVoice();

  // Track session start when connected
  useEffect(() => {
    if (connectionState === 'connected' && !hasTrackedStartRef.current) {
      sessionStartTimeRef.current = Date.now();
      voiceAnalytics.trackSessionStart(language || 'en');
      hasTrackedStartRef.current = true;
    }
  }, [connectionState, language]);

  // Track escalation when triggered
  useEffect(() => {
    if (escalationData && escalationData.reason) {
      voiceAnalytics.trackEscalation(escalationData.reason);
    }
  }, [escalationData]);

  // Navigate to emergency screen when triggered
  useEffect(() => {
    if (emergencyState === 'triggered') {
      router.push('/emergency');
    }
  }, [emergencyState, router]);

  const handleEndCall = () => {
    // Track session end before disconnecting
    if (sessionStartTimeRef.current && hasTrackedStartRef.current) {
      const durationMs = Date.now() - sessionStartTimeRef.current;
      const outcome = emergencyState === 'triggered' 
        ? 'escalated' 
        : voiceError 
          ? 'error' 
          : 'success';
      voiceAnalytics.trackSessionEnd(durationMs, outcome);
    }
    
    // Reset tracking refs
    hasTrackedStartRef.current = false;
    sessionStartTimeRef.current = null;
    
    disconnect();
    router.back();
  };

  const handleEscalationPress = () => {
    // Track escalation before ending session
    voiceAnalytics.trackEscalation('manual_escalation');
    
    // Track session end with escalated outcome
    if (sessionStartTimeRef.current && hasTrackedStartRef.current) {
      const durationMs = Date.now() - sessionStartTimeRef.current;
      voiceAnalytics.trackSessionEnd(durationMs, 'escalated');
    }
    
    // End voice session and show reception contact options
    disconnect();
    // TODO: Navigate to reception contact screen or show modal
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

  // Show escalation button based on data or frustration
  const showEscalation = escalationData !== null || sessionState === 'error';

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

        {/* Spacer */}
        <View className="flex-1" />

        {/* Escalation Button */}
        <EscalationButton
          visible={showEscalation}
          reason={escalationData?.reason}
          onPress={handleEscalationPress}
        />

        {/* Emergency Button - positioned above end call */}
        <View className="mb-6 items-center">
          <EmergencyButton
            size={56}
            progress={emergencyProgress}
            isPressing={emergencyState === 'long_pressing'}
            onPressIn={handleEmergencyLongPressStart}
            onPressOut={handleEmergencyLongPressEnd}
            onTrigger={() => {}} // Handled by useEmergency hook
          />
          <Text className="text-gray-400 text-xs text-center mt-2">
            Hold for emergency
          </Text>
        </View>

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
