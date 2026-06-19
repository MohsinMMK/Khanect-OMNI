import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { createMobileStaffRuntime } from '../../lib/data-layer/runtime';
import { useRecordVitalWithOfflineFallback } from '../../lib/hooks/useOfflineAwareClinicalMutations';

const runtime = createMobileStaffRuntime();

interface VitalsFormProps {
  patientId: string;
  onSaved: () => void;
  onCancel: () => void;
}

export function VitalsForm({ patientId, onSaved, onCancel }: VitalsFormProps) {
  const { saveVital, isPending } = useRecordVitalWithOfflineFallback(runtime, patientId);
  const [temperatureC, setTemperatureC] = useState('');
  const [systolicBp, setSystolicBp] = useState('');
  const [diastolicBp, setDiastolicBp] = useState('');
  const [pulseBpm, setPulseBpm] = useState('');
  const [oxygenSaturationPct, setOxygenSaturationPct] = useState('');
  const [respiratoryRateBpm, setRespiratoryRateBpm] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [offlineBanner, setOfflineBanner] = useState(false);


  const validateField = (label: string, value: string): string | undefined => {
    if (value.trim() === '') return undefined;
    const num = Number(value);
    if (Number.isNaN(num) || num < 0) {
      return `${label} must be a non-negative number`;
    }
    return undefined;
  };

  const handleCancel = () => {
    const isDirty =
      temperatureC !== '' ||
      systolicBp !== '' ||
      diastolicBp !== '' ||
      pulseBpm !== '' ||
      oxygenSaturationPct !== '' ||
      respiratoryRateBpm !== '' ||
      notes !== '';

    if (isDirty) {
      Alert.alert('Discard changes?', 'Unsaved vitals will be lost.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: onCancel },
      ]);
      return;
    }

    onCancel();
  };

  const handleSave = async () => {
    const newErrors: Record<string, string> = {};

    const tempError = validateField('Temperature', temperatureC);
    if (tempError) newErrors.temperatureC = tempError;

    const sysError = validateField('Systolic BP', systolicBp);
    if (sysError) newErrors.systolicBp = sysError;

    const diaError = validateField('Diastolic BP', diastolicBp);
    if (diaError) newErrors.diastolicBp = diaError;

    const pulseError = validateField('Pulse', pulseBpm);
    if (pulseError) newErrors.pulseBpm = pulseError;

    const spo2Error = validateField('SpO2', oxygenSaturationPct);
    if (spo2Error) newErrors.oxygenSaturationPct = spo2Error;

    const rrError = validateField('Respiratory Rate', respiratoryRateBpm);
    if (rrError) newErrors.respiratoryRateBpm = rrError;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const { usedOfflineFallback } = await saveVital({
      patientId,
      temperatureC: temperatureC ? parseFloat(temperatureC) : undefined,
      systolicBp: systolicBp ? parseInt(systolicBp, 10) : undefined,
      diastolicBp: diastolicBp ? parseInt(diastolicBp, 10) : undefined,
      pulseBpm: pulseBpm ? parseInt(pulseBpm, 10) : undefined,
      oxygenSaturationPct: oxygenSaturationPct ? parseInt(oxygenSaturationPct, 10) : undefined,
      respiratoryRateBpm: respiratoryRateBpm ? parseInt(respiratoryRateBpm, 10) : undefined,
      notes: notes || undefined,
    });

    if (usedOfflineFallback) {
      setOfflineBanner(true);
    }

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSaved();
  };

  return (
    <ScrollView className="flex-1">
      <View className="bg-white p-6 rounded-2xl border border-gray-200">
        {offlineBanner && (
          <View className="bg-primary-subtle p-3 rounded-xl mb-4">
            <Text className="text-primary-active text-sm">Saved locally. Will sync when connection returns.</Text>
          </View>
        )}

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">Temperature (°C)</Text>
          <TextInput
            value={temperatureC}
            onChangeText={setTemperatureC}
            keyboardType="numeric"
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="e.g. 37.0"
          />
          {errors.temperatureC && <Text className="text-red-600 text-sm mt-1">{errors.temperatureC}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">Blood Pressure</Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <TextInput
                value={systolicBp}
                onChangeText={setSystolicBp}
                keyboardType="numeric"
                className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                placeholder="Systolic"
              />
              {errors.systolicBp && <Text className="text-red-600 text-sm mt-1">{errors.systolicBp}</Text>}
            </View>
            <View className="flex-1">
              <TextInput
                value={diastolicBp}
                onChangeText={setDiastolicBp}
                keyboardType="numeric"
                className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                placeholder="Diastolic"
              />
              {errors.diastolicBp && <Text className="text-red-600 text-sm mt-1">{errors.diastolicBp}</Text>}
            </View>
          </View>
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">Pulse (bpm)</Text>
          <TextInput
            value={pulseBpm}
            onChangeText={setPulseBpm}
            keyboardType="numeric"
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="e.g. 72"
          />
          {errors.pulseBpm && <Text className="text-red-600 text-sm mt-1">{errors.pulseBpm}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">SpO₂ (%)</Text>
          <TextInput
            value={oxygenSaturationPct}
            onChangeText={setOxygenSaturationPct}
            keyboardType="numeric"
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="e.g. 98"
          />
          {errors.oxygenSaturationPct && <Text className="text-red-600 text-sm mt-1">{errors.oxygenSaturationPct}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">Respiratory Rate (bpm)</Text>
          <TextInput
            value={respiratoryRateBpm}
            onChangeText={setRespiratoryRateBpm}
            keyboardType="numeric"
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="e.g. 16"
          />
          {errors.respiratoryRateBpm && <Text className="text-red-600 text-sm mt-1">{errors.respiratoryRateBpm}</Text>}
        </View>

        <View className="mb-6">
          <Text className="text-gray-700 font-medium mb-2">Notes</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="Additional observations..."
            textAlignVertical="top"
          />
        </View>

        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={handleCancel}
            className="flex-1 bg-gray-100 py-4 rounded-xl"
            disabled={isPending}
          >
            <Text className="text-gray-700 font-semibold text-center">Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSave}
            className="flex-1 bg-primary py-4 rounded-xl"
            disabled={isPending}
          >
            <Text className="text-white font-semibold text-center">Save Vitals</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
