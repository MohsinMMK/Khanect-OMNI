import { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShieldCheck } from 'phosphor-react-native';
import * as SecureStore from 'expo-secure-store';
import { useAuthStore } from '../stores/authStore';
import { colors } from '../constants/colors';

const CONSENT_KEY = 'dpdp.staff_consent_given';

export default function ConsentScreen() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAgree = async () => {
    try {
      setIsSubmitting(true);
      await SecureStore.setItemAsync(CONSENT_KEY, 'true');
      router.replace('/(tabs)');
    } catch {
      Alert.alert('Error', 'Failed to save consent. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDecline = async () => {
    try {
      setIsSubmitting(true);
      // Store sign-out also clears the gateway token bundle and query cache.
      await useAuthStore.getState().signOut();
      await SecureStore.deleteItemAsync(CONSENT_KEY);
      Alert.alert(
        'Consent Required',
        'Consent is required to access patient data.',
        [{ text: 'OK', onPress: () => router.replace('/login') }]
      );
    } catch {
      router.replace('/login');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white px-6">
      <View className="flex-1 items-center justify-center">
        <View className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6">
          <View className="items-center">
            <View className="h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: colors.successSubtle }}>
              <ShieldCheck size={28} color={colors.success} />
            </View>
            <Text className="mt-4 text-2xl font-bold text-gray-900">Data Privacy Consent</Text>
            <Text className="mt-1 text-sm text-gray-500">DPDP Act 2023 Compliance</Text>
          </View>

          <View className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-4">
            <Text className="text-base leading-relaxed text-gray-700">
              You will access patient data for treatment purposes only. All access is logged. Your usage is subject to audit and compliance review.
            </Text>
          </View>

          <View className="mt-6 gap-3">
            <TouchableOpacity
              className="items-center rounded-xl bg-primary px-4 py-3 disabled:opacity-60"
              disabled={isSubmitting}
              onPress={handleAgree}
              accessibilityRole="button"
              accessibilityLabel="I Agree to data privacy consent"
            >
              <Text className="text-base font-semibold text-white">
                {isSubmitting ? 'Processing...' : 'I Agree'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="items-center rounded-xl border border-gray-300 bg-white px-4 py-3 disabled:opacity-60"
              disabled={isSubmitting}
              onPress={handleDecline}
              accessibilityRole="button"
              accessibilityLabel="Decline data privacy consent"
            >
              <Text className="text-base font-semibold text-gray-700">Decline</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
