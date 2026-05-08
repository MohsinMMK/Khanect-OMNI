import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CaretRight, ChatCircle, FirstAid, Flask, Heart, Phone, Robot, Calendar } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../../constants/colors';
import { Card } from '../../../components/ui/Card';
import { AnimatedPressable } from '../../../components/animations/AnimatedPressable';
import { FadeIn } from '../../../components/animations';

interface CareActionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onPress: () => void;
  variant?: 'default' | 'destructive';
}

function CareAction({ icon, title, description, onPress, variant = 'default' }: CareActionProps) {
  const isDestructive = variant === 'destructive';

  return (
    <AnimatedPressable
      scale={0.98}
      hapticStyle={isDestructive ? 'heavy' : 'light'}
      className={`rounded-xl border bg-surface p-4 ${isDestructive ? 'border-error-soft' : 'border-border'}`}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View className="flex-row items-center gap-3">
        <View className={`h-12 w-12 items-center justify-center rounded-pill ${isDestructive ? 'bg-error-soft' : 'bg-surface-muted'}`}>
          {icon}
        </View>
        <View className="flex-1">
          <Text className="font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
            {title}
          </Text>
          <Text className="mt-0.5 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
            {description}
          </Text>
        </View>
        <CaretRight size={20} color={colors.iconMuted} />
      </View>
    </AnimatedPressable>
  );
}

export default function CareHubScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        className="flex-1 px-screen-padding"
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 116, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <FadeIn delay={0}>
          <View>
            <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.2}>
              Messages, calls, and support
            </Text>
            <Text className="mt-1 font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25}>
              Care
            </Text>
          </View>
        </FadeIn>

        <FadeIn delay={50}>
          <Card className="rounded-xl border-primary bg-primary">
            <View className="items-center gap-3">
              <View className="h-14 w-14 items-center justify-center rounded-pill bg-white/15">
                <Phone size={27} color={colors.primaryForeground} weight="fill" />
              </View>
              <View className="items-center">
                <Text className="font-inter text-title-lg font-bold text-primary-foreground" maxFontSizeMultiplier={1.2}>
                  Start Care Session
                </Text>
                <Text className="mt-1 text-center font-inter text-body-sm text-primary-foreground/70" maxFontSizeMultiplier={1.2}>
                  Connect with the AI health assistant
                </Text>
              </View>
              <TouchableOpacity
                className="mt-2 h-11 items-center justify-center rounded-pill bg-surface px-6"
                onPress={() => router.push('/voice-call')}
                activeOpacity={0.82}
                accessibilityRole="button"
                accessibilityLabel="Start Care Session"
              >
                <Text className="font-inter text-label-md font-semibold text-text">Start now</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </FadeIn>

        <FadeIn delay={90}>
          <View className="gap-3">
            <CareAction
              icon={<Heart size={24} color={colors.error} weight="fill" />}
              title="Vitals"
              description="View your blood pressure, pulse, and more"
              onPress={() => router.push('/care/vitals')}
            />
            <CareAction
              icon={<Flask size={24} color={colors.accent} />}
              title="Lab Results"
              description="View your test results and reference ranges"
              onPress={() => router.push('/care/labs')}
            />
            <CareAction
              icon={<Calendar size={24} color={colors.primary} />}
              title="Health Timeline"
              description="See your appointments, vitals, and labs chronologically"
              onPress={() => router.push('/care/timeline')}
            />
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
              icon={<FirstAid size={24} color={colors.error} weight="bold" />}
              title="Emergency"
              description="Get immediate help and emergency contacts"
              onPress={() => router.push('/emergency')}
              variant="destructive"
            />
          </View>
        </FadeIn>

        <FadeIn delay={140}>
          <View className="rounded-xl border border-border bg-surface p-4">
            <Text className="text-center font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
              No messages or calls right now
            </Text>
          </View>
        </FadeIn>
      </ScrollView>
    </SafeAreaView>
  );
}
