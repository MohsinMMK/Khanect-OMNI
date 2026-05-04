import { colors } from '../../constants/colors';
import { useEffect } from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { User } from 'phosphor-react-native';
import Animated, { 
  useAnimatedStyle, 
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';

interface EscalationButtonProps {
  visible: boolean;
  reason?: string;
  onPress: () => void;
  labels?: {
    en: string;
    te?: string;
    hi?: string;
  };
}

const defaultLabels = {
  en: 'Talk to Reception',
  te: 'రిసెప్షన్‌తో మాట్లాడండి',
  hi: 'रिसेप्शन से बात करें',
};

export function EscalationButton({
  visible,
  reason,
  onPress,
  labels = defaultLabels,
}: EscalationButtonProps) {
  const translateY = useSharedValue(100);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { damping: 15 });
      opacity.value = withSpring(1);
    } else {
      translateY.value = withSpring(100);
      opacity.value = withSpring(0);
    }
  }, [visible, translateY, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!visible) return null;

  return (
    <Animated.View
      className="absolute bottom-32 left-4 right-4"
      style={animatedStyle}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        accessibilityLabel={labels.en}
        accessibilityRole="button"
        className="flex-row items-center justify-center py-3 px-6 rounded-xl border-2 bg-white"
        style={{
          borderColor: colors.primary, // Primary blue
          height: 48,
        }}
      >
        <User size={20} color={colors.primary} />
        <Text
          className="ml-2 font-semibold text-base"
          style={{ color: colors.primary }}
        >
          {labels.en}
        </Text>
      </TouchableOpacity>
      
      {reason && (
        <Text className="text-center text-gray-400 text-sm mt-2">
          {getReasonText(reason)}
        </Text>
      )}
    </Animated.View>
  );
}

function getReasonText(reason: string): string {
  switch (reason) {
    case 'p0_emergency':
      return 'Medical emergency detected';
    case 'frustration':
      return 'Having trouble? Let us help';
    case 'low_confidence':
      return 'Getting you someone who can help';
    case 'safety_ambiguity':
      return 'Connecting you with support';
    case 'manual_request':
      return '';
    default:
      return '';
  }
}
