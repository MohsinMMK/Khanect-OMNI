import { colors } from '../../../constants/colors';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Robot } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * AI assistant placeholder screen within the Care stack.
 *
 * This screen serves as a navigation target for the AI assistant surface.
 * Full AI chat functionality will be implemented in a future phase;
 * for now it provides context and a link to the voice assistant.
 */
export default function AIScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 px-4 items-center justify-center">
        <View className="w-20 h-20 rounded-full bg-primary-subtle items-center justify-center mb-6">
          <Robot size={40} color={colors.primary} />
        </View>

        <Text className="text-xl font-semibold text-gray-900 text-center">
          AI Health Assistant
        </Text>

        <Text className="text-gray-500 text-center mt-3 px-8 leading-6">
          Get health guidance and answers to your medical questions. The AI
          assistant can help you understand symptoms, medications, and
          preparation for appointments.
        </Text>

        <TouchableOpacity
          className="bg-primary rounded-2xl py-4 px-8 mt-8"
          onPress={() => router.push('/voice-call')}
          accessibilityRole="button"
          accessibilityLabel="Start voice session with AI assistant"
        >
          <Text className="text-white font-semibold text-base">
            Start Voice Session
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mt-4 py-3 px-6"
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back to care hub"
        >
          <Text className="text-gray-500 font-medium text-sm">
            Back to Care
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
