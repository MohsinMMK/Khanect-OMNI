import { colors } from '../../../constants/colors';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Suspense } from 'react';
import { usePatientRecordQuery } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../../lib/data-layer/runtime';
import { VitalsForm } from '../../../components/vitals/VitalsForm';

const runtime = createMobileStaffRuntime();

function VitalsScreenContent({ patientId }: { patientId: string }) {
  const router = useRouter();
  const { data: record } = usePatientRecordQuery(runtime, patientId);
  const patient = record.patient;

  return (
    <View className="flex-1 p-6">
      <View className="flex-row items-center mb-6">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-primary font-medium">&larr; Back</Text>
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-900 flex-1">Record Vitals</Text>
        {patient.first_name && patient.last_name && (
          <View className="w-10 h-10 bg-primary-subtle rounded-full items-center justify-center">
            <Text className="text-primary-active font-bold">
              {patient.first_name[0]}{patient.last_name[0]}
            </Text>
          </View>
        )}
      </View>

      <VitalsForm
        patientId={patientId}
        onSaved={() => router.back()}
        onCancel={() => router.back()}
      />
    </View>
  );
}

export default function RecordVitalsScreen() {
  const router = useRouter();
  const { id: patientId } = useLocalSearchParams<{ id: string }>();

  if (!patientId) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center p-6">
        <Text className="text-red-600 text-lg font-semibold mb-2">Error</Text>
        <Text className="text-gray-600 mb-6">Patient ID is required</Text>
        <TouchableOpacity onPress={() => router.back()} className="bg-primary px-6 py-3 rounded-xl">
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Suspense
        fallback={
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        }
      >
        <VitalsScreenContent patientId={patientId} />
      </Suspense>
    </SafeAreaView>
  );
}
