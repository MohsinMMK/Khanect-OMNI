import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Modal } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Suspense } from 'react';
import { usePatientRecordQuery } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../../lib/data-layer/runtime';
import { IcuVitalForm } from '../../../components/vitals/IcuVitalForm';
import { colors } from '../../../constants/colors';

const runtime = createMobileStaffRuntime();

type AlarmLevel = 'green' | 'yellow' | 'red';

function getAlarmStatus(label: string, value: number | null | undefined): AlarmLevel {
  if (value === null || value === undefined) return 'green';

  switch (label) {
    case 'temp':
      if (value < 35 || value > 39) return 'red';
      if (value < 36 || value > 38) return 'yellow';
      return 'green';
    case 'pulse':
      if (value < 50 || value > 120) return 'red';
      if (value < 60 || value > 100) return 'yellow';
      return 'green';
    case 'sys':
      if (value < 80 || value > 180) return 'red';
      if (value < 90 || value > 140) return 'yellow';
      return 'green';
    case 'dia':
      if (value < 50 || value > 110) return 'red';
      if (value < 60 || value > 90) return 'yellow';
      return 'green';
    case 'spo2':
      if (value < 90) return 'red';
      if (value < 95) return 'yellow';
      return 'green';
    case 'rr':
      if (value < 10 || value > 30) return 'red';
      if (value < 12 || value > 20) return 'yellow';
      return 'green';
    default:
      return 'green';
  }
}

function AlarmDot({ level }: { level: AlarmLevel }) {
  const color = level === 'red' ? '#ef4444' : level === 'yellow' ? '#eab308' : '#22c55e';
  return <View className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />;
}

function VitalCard({
  label,
  value,
  unit,
  alarmKey,
}: {
  label: string;
  value: number | null | undefined;
  unit: string;
  alarmKey: string;
}) {
  const level = getAlarmStatus(alarmKey, value);
  return (
    <View className="bg-white p-4 rounded-2xl border border-gray-200 flex-1 min-w-[45%]">
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-gray-500 text-xs">{label}</Text>
        <AlarmDot level={level} />
      </View>
      <Text className="text-gray-900 text-xl font-bold">
        {value !== null && value !== undefined ? value : '--'} {unit}
      </Text>
    </View>
  );
}

function IcuVitalsContent({ patientId }: { patientId: string }) {
  const router = useRouter();
  const { data: record } = usePatientRecordQuery(runtime, patientId);
  const [modalVisible, setModalVisible] = useState(false);

  const latestVital = record.vitals?.[0];
  const patient = record.patient;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-6">
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Text className="text-primary font-medium">&larr; Back</Text>
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900 flex-1">ICU Vitals</Text>
          {patient.first_name && patient.last_name && (
            <View className="w-10 h-10 bg-primary-subtle rounded-full items-center justify-center">
              <Text className="text-primary-active font-bold">
                {patient.first_name[0]}{patient.last_name[0]}
              </Text>
            </View>
          )}
        </View>

        <View className="flex-row flex-wrap gap-3 mb-6">
          <VitalCard label="Temperature" value={latestVital?.temperatureC} unit="°C" alarmKey="temp" />
          <VitalCard label="Pulse" value={latestVital?.pulseBpm} unit="bpm" alarmKey="pulse" />
          <VitalCard label="Systolic BP" value={latestVital?.systolicBp} unit="mmHg" alarmKey="sys" />
          <VitalCard label="Diastolic BP" value={latestVital?.diastolicBp} unit="mmHg" alarmKey="dia" />
          <VitalCard label="SpO₂" value={latestVital?.oxygenSaturationPct} unit="%" alarmKey="spo2" />
          <VitalCard label="Respiratory Rate" value={latestVital?.respiratoryRateBpm} unit="bpm" alarmKey="rr" />
        </View>

        {latestVital?.notes && (
          <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-6">
            <Text className="text-gray-500 text-xs mb-2">Notes</Text>
            <Text className="text-gray-700 text-sm">{latestVital.notes}</Text>
          </View>
        )}

        {!latestVital && (
          <View className="bg-white p-6 rounded-2xl border border-gray-200 mb-6 items-center">
            <Text className="text-gray-500 text-sm">No vitals recorded yet.</Text>
          </View>
        )}

        <TouchableOpacity onPress={() => setModalVisible(true)} className="bg-primary py-4 rounded-xl">
          <Text className="text-white font-semibold text-center">Record ICU Vitals</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        animationType="slide"
        presentationStyle="pageSheet"
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView className="flex-1 bg-gray-50">
          <View className="flex-1 p-6">
            <View className="flex-row items-center mb-4">
              <TouchableOpacity onPress={() => setModalVisible(false)} className="mr-4">
                <Text className="text-primary font-medium">Cancel</Text>
              </TouchableOpacity>
              <Text className="text-xl font-bold text-gray-900 flex-1">Record ICU Vitals</Text>
            </View>
            <IcuVitalForm
              patientId={patientId}
              onSaved={() => setModalVisible(false)}
              onCancel={() => setModalVisible(false)}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

export default function IcuVitalsScreen() {
  const router = useRouter();
  const { id: patientId } = useLocalSearchParams<{ id: string }>();

  if (!patientId) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center p-6">
        <Stack.Screen options={{ title: 'ICU Vitals' }} />
        <Text className="text-red-600 text-lg font-semibold mb-2">Error</Text>
        <Text className="text-gray-600 mb-6">Patient ID is required</Text>
        <TouchableOpacity onPress={() => router.back()} className="bg-primary px-6 py-3 rounded-xl">
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <Suspense
      fallback={
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      }
    >
      <Stack.Screen options={{ title: 'ICU Vitals' }} />
      <IcuVitalsContent patientId={patientId} />
    </Suspense>
  );
}
