import { colors } from '../constants/colors';
import { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Phone, Microphone, MicrophoneSlash, ArrowsClockwise, Users, WarningCircle } from 'phosphor-react-native';
import { useVoice } from '../contexts/VoiceContext';
import { voiceAnalytics } from '../lib/analytics/voice';
import { BookingConfirmation } from '../components/voice/BookingConfirmation';
import { EmergencyButton } from '../components/voice/EmergencyButton';
import { EscalationButton } from '../components/voice/EscalationButton';
import type { VoiceAvailabilityState } from '../types/voice';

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

/**
 * UnavailableStateCard - Shows when voice is not available
 */
function UnavailableStateCard({ 
  availability, 
  onRetry 
}: { 
  availability: VoiceAvailabilityState; 
  onRetry: () => void;
}) {
  const router = useRouter();
  
  return (
    <View className="bg-gray-800 rounded-2xl p-6 w-full mb-8">
      <View className="items-center mb-4">
        <View className="w-16 h-16 rounded-full bg-gray-700 items-center justify-center mb-4">
          <MicrophoneSlash color={colors.mutedForeground} size={32} />
        </View>
        <Text className="text-white text-xl font-semibold text-center">
          Voice Assistant Unavailable
        </Text>
      </View>
      
      <Text className="text-gray-300 text-base text-center mb-6">
        {availability.message || 'Voice service is currently unavailable.'}
      </Text>

      {/* Retry button if retryable */}
      {availability.retryable && (
        <TouchableOpacity
          className="bg-primary rounded-xl py-3 px-6 mb-3 flex-row items-center justify-center"
          onPress={onRetry}
        >
          <ArrowsClockwise color={colors.primaryForeground} size={20} style={{ marginRight: 8 }} />
          <Text className="text-white font-semibold ml-2">Try Again</Text>
        </TouchableOpacity>
      )}

      {/* Handoff options */}
      {availability.handoffRequired && (
        <View className="mt-2">
          <Text className="text-gray-400 text-sm text-center mb-3">
            You can also:
          </Text>
          <View className="flex-row justify-center space-x-3">
            <TouchableOpacity
              className="bg-amber-600 rounded-xl py-3 px-5 flex-row items-center"
              onPress={() => {
                voiceAnalytics.trackEvent('handoff_to_reception');
                router.push('/reception');
              }}
            >
              <Users color={colors.primaryForeground} size={18} />
              <Text className="text-white font-medium ml-2">Contact Reception</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

/**
 * ReconnectingStateCard - Shows when attempting to reconnect
 */
function ReconnectingStateCard({ 
  attempt, 
  maxAttempts,
  onCancel,
}: { 
  attempt: number; 
  maxAttempts: number;
  onCancel: () => void;
}) {
  return (
    <View className="bg-gray-800 rounded-2xl p-6 w-full mb-8">
      <View className="items-center mb-4">
        <ActivityIndicator size="large" color={colors.primary} className="mb-4" />
        <Text className="text-white text-xl font-semibold">
          Reconnecting...
        </Text>
      </View>
      
      <Text className="text-gray-300 text-base text-center mb-2">
        Attempt {attempt} of {maxAttempts}
      </Text>
      
      <Text className="text-gray-400 text-sm text-center mb-6">
        Trying to restore your voice session
      </Text>

      <TouchableOpacity
        className="bg-gray-700 rounded-xl py-3 px-6"
        onPress={onCancel}
      >
        <Text className="text-white font-medium text-center">Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

/**
 * HandoffStateCard - Shows when human handoff is required
 */
function HandoffStateCard({ 
  onContactReception 
}: { 
  onContactReception: () => void;
}) {
  const router = useRouter();
  
  return (
    <View className="bg-amber-900/30 rounded-2xl p-6 w-full mb-8 border border-amber-700/50">
      <View className="items-center mb-4">
        <View className="w-16 h-16 rounded-full bg-amber-800/50 items-center justify-center mb-4">
          <WarningCircle color={colors.warning} size={32} />
        </View>
        <Text className="text-white text-xl font-semibold text-center">
          Connection Lost
        </Text>
      </View>
      
      <Text className="text-amber-200/80 text-base text-center mb-6">
        We couldn&apos;t restore your voice session. Please contact reception for assistance.
      </Text>

      <View className="space-y-3">
        <TouchableOpacity
          className="bg-amber-600 rounded-xl py-3 px-6 flex-row items-center justify-center"
          onPress={onContactReception}
        >
          <Users color={colors.primaryForeground} size={20} />
          <Text className="text-white font-semibold ml-2">Contact Reception</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-gray-700 rounded-xl py-3 px-6"
          onPress={() => router.back()}
        >
          <Text className="text-white font-medium text-center">Go Back</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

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
    isAvailable,
    availability,
    isReconnecting,
    reconnectionAttempt,
    maxReconnectionAttempts,
    reconnect,
    connect,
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
    router.push('/reception');
  };

  const handleBookingConfirm = () => {
    // The agent handles confirmation via data channel;
    // the UI just dismisses the overlay.
    voiceAnalytics.trackEvent('booking_confirmed');
  };

  const handleBookingCancel = () => {
    // The agent handles cancellation via data channel.
    voiceAnalytics.trackEvent('booking_cancelled');
  };

  const handleRetry = async () => {
    voiceAnalytics.trackEvent('voice_retry_attempt');
    await reconnect();
  };

  const handleContactReception = () => {
    voiceAnalytics.trackEvent('handoff_to_reception');
    router.push('/reception');
  };

  const isActive = connectionState !== 'disconnected';
  const stateLabel = STATE_LABELS[sessionState] || sessionState;
  const stateColor = STATE_COLORS[sessionState] || 'bg-gray-400';

  // Show escalation button based on data or frustration
  const showEscalation = escalationData !== null || sessionState === 'error';

  // Determine main content based on state
  const renderMainContent = () => {
    // 1. Handoff required - show handoff UI
    if (availability?.handoffRequired) {
      return <HandoffStateCard onContactReception={handleContactReception} />;
    }

    // 2. Not available - show unavailable UI
    if (!isAvailable && !isActive) {
      return <UnavailableStateCard availability={availability} onRetry={handleRetry} />;
    }

    // 3. Reconnecting - show reconnecting UI
    if (isReconnecting) {
      return (
        <ReconnectingStateCard
          attempt={reconnectionAttempt}
          maxAttempts={maxReconnectionAttempts}
          onCancel={handleEndCall}
        />
      );
    }

    // 4. Connecting - show loading
    if (connectionState === 'connecting') {
      return (
        <View className="items-center mb-8">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-gray-300 text-lg mt-4">
            Connecting to voice assistant...
          </Text>
        </View>
      );
    }

    // 5. Normal active session UI
    return (
      <>
        {/* Status indicator */}
        <View className="items-center mb-8">
          <View
            className={`w-32 h-32 rounded-full items-center justify-center ${stateColor}`}
          >
            {sessionState === 'listening' ? (
              <Microphone color={colors.primaryForeground} size={48} />
            ) : (
              <MicrophoneSlash color={colors.primaryForeground} size={48} />
            )}
          </View>
          <Text className="text-white text-xl font-semibold mt-6">
            {stateLabel}
          </Text>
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
            {voiceError.recoverable && (
              <TouchableOpacity
                className="mt-3 bg-red-700 rounded-lg py-2 px-4"
                onPress={handleRetry}
              >
                <Text className="text-white text-sm font-medium text-center">
                  Retry Connection
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-900">
      <View className="flex-1 items-center justify-center px-6">
        {renderMainContent()}

        {/* Spacer */}
        <View className="flex-1" />

        {/* Escalation Button - shown when appropriate */}
        <EscalationButton
          visible={showEscalation && isActive}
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

        {/* End call button - only show when active */}
        {isActive && (
          <TouchableOpacity
            className="w-16 h-16 rounded-full bg-red-600 items-center justify-center"
            onPress={handleEndCall}
            accessibilityLabel="End voice call"
            accessibilityRole="button"
          >
            <Phone color={colors.primaryForeground} size={28} />
          </TouchableOpacity>
        )}

        {/* Show back button when not active and not showing handoff */}
        {!isActive && !availability?.handoffRequired && (
          <TouchableOpacity
            className="w-16 h-16 rounded-full bg-gray-700 items-center justify-center"
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          >
            <Text className="text-white font-medium">Back</Text>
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
