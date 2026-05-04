import { colors } from '../../constants/colors';
import { TouchableOpacity, View, Text, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Microphone, MicrophoneSlash, WarningCircle } from 'phosphor-react-native';
import { useVoice } from '../../contexts/VoiceContext';

const voiceFabShadowStyle =
  Platform.OS === 'web'
    ? { boxShadow: '0px 8px 16px rgba(37, 99, 235, 0.22)' }
    : {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 16,
        elevation: 8,
      };

const voiceCardShadowStyle =
  Platform.OS === 'web'
    ? { boxShadow: '0px 4px 10px rgba(15, 23, 42, 0.08)' }
    : {
        shadowColor: colors.ink,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
      };

/**
 * VoiceButton - Floating Action Button for voice assistant
 * 
 * Design principles:
 * - Voice button ALWAYS stays visible (even when unavailable)
 * - Unavailable state shows clear indicator, not hidden
 * - Tapping when unavailable navigates to voice screen to show options
 * - Consistent positioning and sizing
 */
export function VoiceButton() {
  const router = useRouter();
  const { connect, isConnected, isAvailable, availability } = useVoice();

  const isUnavailable = !isAvailable;
  const showHandoffIndicator = availability?.handoffRequired;

  const handlePress = async () => {
    // Always navigate to voice screen - let it handle the state
    if (!isConnected && isAvailable) {
      await connect();
    }
    router.push('/voice-call');
  };

  // Dynamic background color based on availability
  const getBackgroundColor = () => {
    if (showHandoffIndicator) return 'bg-amber-500';
    if (isUnavailable) return 'bg-gray-400';
    return 'bg-primary';
  };

  // Dynamic icon based on availability
  const getIcon = () => {
    if (showHandoffIndicator) {
      return <WarningCircle color={colors.primaryForeground} size={24} />;
    }
    if (isUnavailable) {
      return <MicrophoneSlash color={colors.primaryForeground} size={24} />;
    }
    return <Microphone color={colors.primaryForeground} size={24} />;
  };

  return (
    <TouchableOpacity
      className={`absolute bottom-6 right-6 w-14 h-14 rounded-full ${getBackgroundColor()} items-center justify-center`}
      onPress={handlePress}
      activeOpacity={0.8}
      accessibilityLabel={isUnavailable ? "Voice assistant unavailable" : "Start voice call"}
      accessibilityRole="button"
      accessibilityState={{ disabled: isUnavailable }}
      style={voiceFabShadowStyle}
    >
      {getIcon()}
      
      {/* Unavailable indicator dot */}
      {isUnavailable && !showHandoffIndicator && (
        <View className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
      )}
    </TouchableOpacity>
  );
}

/**
 * CompactVoiceButton - Smaller variant for constrained layouts
 */
export function CompactVoiceButton() {
  const router = useRouter();
  const { connect, isConnected, isAvailable } = useVoice();

  const handlePress = async () => {
    if (!isConnected && isAvailable) {
      await connect();
    }
    router.push('/voice-call');
  };

  return (
    <TouchableOpacity
      className={`w-12 h-12 rounded-full ${isAvailable ? 'bg-primary' : 'bg-gray-400'} items-center justify-center`}
      onPress={handlePress}
      accessibilityLabel={isAvailable ? "Start voice call" : "Voice unavailable"}
    >
      {isAvailable ? (
        <Microphone color={colors.primaryForeground} size={20} />
      ) : (
        <MicrophoneSlash color={colors.primaryForeground} size={20} />
      )}
    </TouchableOpacity>
  );
}

/**
 * VoiceEntryCard - Card variant for empty states or prompts
 */
export function VoiceEntryCard() {
  const router = useRouter();
  const { isAvailable, availability } = useVoice();

  return (
    <TouchableOpacity
      className="bg-white rounded-xl border border-gray-200 mx-4 mb-4 p-4"
      onPress={() => router.push('/voice-call')}
      activeOpacity={0.7}
      style={voiceCardShadowStyle}
    >
      <View className="flex-row items-center">
        <View className={`w-12 h-12 rounded-full ${isAvailable ? 'bg-primary-subtle' : 'bg-gray-100'} items-center justify-center mr-4`}>
          {isAvailable ? (
            <Microphone color={colors.primary} size={24} />
          ) : (
            <MicrophoneSlash color={colors.mutedForeground} size={24} />
          )}
        </View>
        <View className="flex-1">
          <Text className="text-lg font-semibold text-gray-900">
            {isAvailable ? 'Talk to Assistant' : 'Voice Assistant'}
          </Text>
          <Text className="text-sm text-gray-500">
            {isAvailable 
              ? 'Book appointments, ask questions, get help'
              : availability?.message || 'Currently unavailable'
            }
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
