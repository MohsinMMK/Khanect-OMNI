import { colors } from '../../../constants/colors';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ChatCircle,
  Phone,
  Robot,
  FirstAid,
  CaretRight,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SurfaceCard } from '@khanect/shared';
import { PatientScreenShell } from '../../../components/patient-screen-shell';

/**
 * Care hub screen -- the unified entry point for care interactions.
 *
 * Provides navigation to:
 * - Messages (in-tab stack: care/messages)
 * - Voice call (app-root modal: /voice-call)
 * - AI assistant (in-tab stack: care/ai)
 * - Emergency (app-root modal: /emergency)
 */

interface CareActionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onPress: () => void;
  variant?: 'default' | 'destructive';
}

function CareAction({ icon, title, description, onPress, variant = 'default' }: CareActionProps) {
  const borderClass = variant === 'destructive'
    ? 'border-red-200'
    : 'border-gray-100';

  return (
    <TouchableOpacity
      className={`bg-white rounded-2xl border ${borderClass} p-4 mb-3 flex-row items-center`}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View className="w-12 h-12 rounded-full bg-gray-50 items-center justify-center mr-4">
        {icon}
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-gray-900">{title}</Text>
        <Text className="text-sm text-gray-500 mt-0.5">{description}</Text>
      </View>
      <CaretRight size={20} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

export default function CareHubScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        <PatientScreenShell
          title="Care"
          subtitle="Messages, calls, and AI support appear here"
        >

        {/* Primary CTA */}
        <TouchableOpacity
          className="bg-primary rounded-2xl p-5 mb-6 items-center"
          onPress={() => router.push('/voice-call')}
          accessibilityRole="button"
          accessibilityLabel="Start Care Session"
        >
          <Phone size={28} color={colors.primaryForeground} weight="fill" />
          <Text className="text-white font-semibold text-lg mt-2">
            Start Care Session
          </Text>
          <Text className="text-primary-subtle text-sm mt-1">
            Connect with the AI health assistant
          </Text>
        </TouchableOpacity>

        {/* Care actions list */}
        <CareAction
          icon={<ChatCircle size={24} color={colors.primary} />}
          title="Messages"
          description="View notifications and care updates"
          onPress={() => router.push('/care/messages')}
        />

        <CareAction
          icon={<Robot size={24} color={colors.primary} />}
          title="AI Assistant"
          description="Get health guidance and information"
          onPress={() => router.push('/care/ai')}
        />

        <CareAction
          icon={<Phone size={24} color={colors.primary} />}
          title="Voice Call"
          description="Talk to the health assistant"
          onPress={() => router.push('/voice-call')}
        />

        <CareAction
          icon={<FirstAid size={24} color={colors.destructive} />}
          title="Emergency"
          description="Get immediate help and emergency contacts"
          onPress={() => router.push('/emergency')}
          variant="destructive"
        />

        {/* Empty state hint */}
        <SurfaceCard persona="patient" style={{ marginTop: 16, marginBottom: 32 }}>
          <Text className="text-xs text-gray-400 text-center">
            No active care interactions
          </Text>
        </SurfaceCard>
        </PatientScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
