import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PharmacyScreen() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 items-center justify-center p-6">
        <Text className="text-lg font-semibold text-gray-900">Pharmacy</Text>
        <Text className="mt-2 text-sm text-gray-500 text-center">
          Pharmacy queue and dispensing will be available here.
        </Text>
      </View>
    </SafeAreaView>
  );
}
