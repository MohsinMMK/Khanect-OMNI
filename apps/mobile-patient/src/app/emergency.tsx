import { colors } from '../constants/colors';
import { View, Text, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Phone, MapPin, ArrowLeft, Siren } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';

// These should be set per-tenant in the build config (e.g. via EAS secrets or app.config.js).
// Defaults fall back to India's national emergency number (108) and generic labels.
const HOSPITAL_NAME = process.env.EXPO_PUBLIC_EMERGENCY_NAME || 'Emergency Services';
const HOSPITAL_PHONE = process.env.EXPO_PUBLIC_EMERGENCY_PHONE || '108';
const HOSPITAL_ADDRESS = process.env.EXPO_PUBLIC_EMERGENCY_ADDRESS || '';

export default function EmergencyScreen() {
  const router = useRouter();

  const handleCallHospital = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    Linking.openURL(`tel:${HOSPITAL_PHONE.replace(/-/g, '')}`);
  };

  const handleCall112 = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    Linking.openURL('tel:112');
  };

  const handleBackToHome = () => {
    // End voice session and navigate home
    router.replace('/');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 py-8">
        {/* Header */}
        <View className="items-center mb-8">
          <View 
            className="w-20 h-20 rounded-full items-center justify-center mb-4"
            style={{ backgroundColor: colors.errorSubtle }} // red-100
          >
            <Siren size={40} color={colors.destructive} weight="fill" />
          </View>
          
          <Text 
            className="text-3xl font-bold text-center"
            style={{ color: colors.destructive }}
          >
            EMERGENCY
          </Text>
          
          <Text className="text-lg text-gray-500 text-center mt-2">
            This sounds like a medical emergency
          </Text>
        </View>

        {/* Hospital Info Card */}
        <View 
          className="rounded-2xl p-6 mb-6 border"
          style={{ backgroundColor: colors.canvas, borderColor: colors.border }}
        >
          <View className="flex-row items-center mb-3">
            <View 
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: colors.infoSubtle }}
            >
              <Text className="text-blue-600 font-bold text-lg">🏥</Text>
            </View>
            <View className="ml-3">
              <Text className="text-lg font-semibold text-gray-900">
                {HOSPITAL_NAME}
              </Text>
              <Text className="text-gray-500">{HOSPITAL_PHONE}</Text>
            </View>
          </View>
          
          <View className="flex-row items-center">
            <MapPin size={16} color={colors.mutedForeground} />
            <Text className="ml-2 text-gray-500 text-sm">
              {HOSPITAL_ADDRESS}
            </Text>
          </View>
        </View>

        {/* Call Hospital Button */}
        <TouchableOpacity
          onPress={handleCallHospital}
          activeOpacity={0.9}
          accessibilityLabel="Call hospital now"
          accessibilityRole="button"
          className="flex-row items-center justify-center py-4 rounded-xl mb-4"
          style={{ backgroundColor: colors.destructive, height: 56 }}
        >
          <Phone size={24} color={colors.primaryForeground} weight="fill" />
          <Text className="ml-2 text-white font-semibold text-lg">
            Call Hospital Now
          </Text>
        </TouchableOpacity>

        {/* Divider */}
        <View className="flex-row items-center my-4">
          <View className="flex-1 h-px bg-gray-200" />
          <Text className="mx-4 text-gray-400">OR</Text>
          <View className="flex-1 h-px bg-gray-200" />
        </View>

        {/* Dial 112 */}
        <TouchableOpacity
          onPress={handleCall112}
          activeOpacity={0.8}
          accessibilityLabel="Dial 112 emergency number"
          accessibilityRole="button"
          className="items-center py-3"
        >
          <Text 
            className="font-semibold text-base underline"
            style={{ color: colors.destructive }}
          >
            Dial 112 (National Emergency)
          </Text>
        </TouchableOpacity>

        {/* Spacer */}
        <View className="flex-1" />

        {/* Back Button */}
        <TouchableOpacity
          onPress={handleBackToHome}
          activeOpacity={0.8}
          accessibilityLabel="Back to home"
          accessibilityRole="button"
          className="flex-row items-center justify-center py-4 rounded-xl border"
          style={{ height: 48, borderColor: colors.input }}
        >
          <ArrowLeft size={20} color={colors.ink} />
          <Text className="ml-2 text-gray-700 font-medium text-base">
            Back to Home
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
