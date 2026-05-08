import { colors } from '../constants/colors';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { User, Calendar, ArrowLeft } from 'phosphor-react-native';
import { FadeIn, StaggerContainer } from '../components/animations';
import { useHaptics } from '../hooks/useHaptics';
import { useToast } from '../components/feedback/Toast';

export default function BookingScreen() {
  const router = useRouter();
  const haptics = useHaptics();
  const { showToast } = useToast();

  const [providerId, setProviderId] = useState('');
  const [date, setDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFindSlots = () => {
    const trimmedProviderId = providerId.trim();
    if (!trimmedProviderId) {
      setError('Provider ID is required.');
      haptics.error();
      showToast('Provider ID is required', 'error');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Date must be in YYYY-MM-DD format.');
      haptics.warning();
      showToast('Invalid date format', 'error');
      return;
    }

    const parsedDate = new Date(`${date}T00:00:00`);
    if (Number.isNaN(parsedDate.getTime())) {
      setError('Please enter a valid date.');
      haptics.warning();
      showToast('Invalid date', 'error');
      return;
    }

    setSubmitting(true);
    setError(null);
    haptics.light();

    router.push({
      pathname: '/booking/slots',
      params: { providerId: trimmedProviderId, date },
    });

    setSubmitting(false);
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView className="flex-1 px-screen-padding" keyboardShouldPersistTaps="handled">
        <FadeIn delay={0}>
          <View className="py-6">
            <View className="flex-row items-center gap-2 mb-2">
              <TouchableOpacity onPress={handleBack} accessibilityRole="button" accessibilityLabel="Go back">
                <ArrowLeft size={24} color={colors.text} weight="bold" />
              </TouchableOpacity>
              <Text className="text-headline-lg text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>
                Book Appointment
              </Text>
            </View>
            <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mt-1" maxFontSizeMultiplier={1.3}>
              Find available slots with your provider
            </Text>
          </View>
        </FadeIn>

        {error && (
          <FadeIn delay={0}>
            <View className="mb-4 rounded-xl border border-error-soft bg-error-soft dark:bg-error-dark-soft p-3" accessibilityRole="alert">
              <Text className="text-body-sm text-error font-inter" maxFontSizeMultiplier={1.3}>{error}</Text>
            </View>
          </FadeIn>
        )}

        <StaggerContainer staggerDelay={60}>
          <View className="bg-surface dark:bg-surface-dark rounded-xl border border-border dark:border-border-dark p-card-padding mb-4 gap-4">
            <View>
              <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2" maxFontSizeMultiplier={1.2}>Provider ID</Text>
              <View className="flex-row items-center bg-input dark:bg-input-dark rounded-xl border border-border dark:border-border-dark px-4 h-field-height">
                <View className="mr-3"><User size={20} color={colors.iconMuted} /></View>
                <TextInput
                  value={providerId}
                  onChangeText={setProviderId}
                  placeholder="Enter provider ID (e.g. prov-123)"
                  autoCapitalize="none"
                  className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                  placeholderTextColor={colors.textSubtle}
                  accessibilityLabel="Provider ID"
                  maxFontSizeMultiplier={1.3}
                />
              </View>
            </View>

            <View>
              <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2" maxFontSizeMultiplier={1.2}>Date (YYYY-MM-DD)</Text>
              <View className="flex-row items-center bg-input dark:bg-input-dark rounded-xl border border-border dark:border-border-dark px-4 h-field-height">
                <View className="mr-3"><Calendar size={20} color={colors.iconMuted} /></View>
                <TextInput
                  value={date}
                  onChangeText={setDate}
                  placeholder="2026-05-08"
                  autoCapitalize="none"
                  className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                  placeholderTextColor={colors.textSubtle}
                  accessibilityLabel="Date"
                  maxFontSizeMultiplier={1.3}
                />
              </View>
            </View>
          </View>
        </StaggerContainer>

        <FadeIn delay={200}>
          <TouchableOpacity
            className={`h-button-height rounded-pill items-center justify-center ${submitting ? 'bg-primary/50' : 'bg-primary dark:bg-primary-dark'}`}
            onPress={handleFindSlots}
            disabled={submitting}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Find slots"
          >
            {submitting ? (
              <ActivityIndicator size="small" color={colors.primaryForeground} />
            ) : (
              <Text className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-md" maxFontSizeMultiplier={1.2}>Find Slots</Text>
            )}
          </TouchableOpacity>
        </FadeIn>

        <FadeIn delay={260}>
          <TouchableOpacity className="items-center py-4 mb-6" onPress={handleBack} disabled={submitting}>
            <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>Cancel</Text>
          </TouchableOpacity>
        </FadeIn>
      </ScrollView>
    </SafeAreaView>
  );
}
