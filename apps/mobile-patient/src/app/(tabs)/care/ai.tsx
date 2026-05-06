import { Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Microphone, Robot } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../../constants/colors';

export default function AIScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <View className="flex-1 px-screen-padding" style={{ paddingTop: 24, paddingBottom: 116 }}>
        <TouchableOpacity
          className="mb-8 h-11 w-11 items-center justify-center rounded-pill border border-border bg-surface"
          onPress={() => router.back()}
          activeOpacity={0.82}
          accessibilityRole="button"
          accessibilityLabel="Go back to care hub"
        >
          <ArrowLeft size={20} color={colors.icon} />
        </TouchableOpacity>

        <View className="flex-1 items-center justify-center">
          <View className="mb-6 h-20 w-20 items-center justify-center rounded-pill bg-surface">
            <Robot size={40} color={colors.primary} weight="bold" />
          </View>

          <Text className="text-center font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.2}>
            AI Health Assistant
          </Text>

          <Text className="mt-3 max-w-[320px] text-center font-inter text-body-md leading-6 text-text-muted" maxFontSizeMultiplier={1.25}>
            Get health guidance and answers to medical questions. The assistant can help you understand symptoms, medications, and appointment preparation.
          </Text>

          <TouchableOpacity
            className="mt-8 h-button-height flex-row items-center justify-center gap-2 rounded-pill bg-primary px-8"
            onPress={() => router.push('/voice-call')}
            activeOpacity={0.82}
            accessibilityRole="button"
            accessibilityLabel="Start voice session with AI assistant"
          >
            <Microphone size={20} color={colors.primaryForeground} weight="bold" />
            <Text className="font-inter text-label-md font-semibold text-primary-foreground">Start Voice Session</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="mt-4 h-11 items-center justify-center rounded-pill px-6"
            onPress={() => router.back()}
            activeOpacity={0.82}
            accessibilityRole="button"
            accessibilityLabel="Back to Care"
          >
            <Text className="font-inter text-label-sm font-semibold text-text-muted">Back to Care</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
