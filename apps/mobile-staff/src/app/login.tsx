import { colors } from '../constants/colors';
import { useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/authStore';

export default function StaffLoginScreen() {
  const router = useRouter();
  const signIn = useAuthStore(state => state.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing details', 'Enter both email and password.');
      return;
    }

    try {
      setIsSubmitting(true);
      await signIn(email.trim(), password);
      router.replace('/');
    } catch (error) {
      Alert.alert(
        'Sign in failed',
        error instanceof Error ? error.message : 'Unable to sign in.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <View className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6">
        <Text className="text-2xl font-bold text-gray-900">Staff Sign In</Text>
        <Text className="mt-1 text-sm text-gray-500">Use your staff credentials.</Text>

        <View className="mt-6 gap-3">
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            className="rounded-xl border border-gray-300 px-4 py-3 text-base text-gray-900"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.mutedForeground}
            value={email}
          />
          <TextInput
            className="rounded-xl border border-gray-300 px-4 py-3 text-base text-gray-900"
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.mutedForeground}
            secureTextEntry
            value={password}
          />
        </View>

        <TouchableOpacity
          className="mt-5 items-center rounded-xl bg-primary px-4 py-3 disabled:opacity-60"
          disabled={isSubmitting}
          onPress={handleLogin}
        >
          <Text className="text-base font-semibold text-white">
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

