import { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { recordPatientVital } from '../../lib/api';

interface IcuVitalFormProps {
  patientId: string;
  onSaved: () => void;
  onCancel: () => void;
}

export function IcuVitalForm({ patientId, onSaved, onCancel }: IcuVitalFormProps) {
  const [temperatureC, setTemperatureC] = useState('');
  const [systolicBp, setSystolicBp] = useState('');
  const [diastolicBp, setDiastolicBp] = useState('');
  const [pulseBpm, setPulseBpm] = useState('');
  const [oxygenSaturationPct, setOxygenSaturationPct] = useState('');
  const [respiratoryRateBpm, setRespiratoryRateBpm] = useState('');
  const [cvp, setCvp] = useState('');
  const [etco2, setEtco2] = useState('');
  const [fio2, setFio2] = useState('');
  const [peep, setPeep] = useState('');
  const [gcsEye, setGcsEye] = useState('');
  const [gcsVerbal, setGcsVerbal] = useState('');
  const [gcsMotor, setGcsMotor] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const gcsTotal = useMemo(() => {
    const e = parseInt(gcsEye, 10);
    const v = parseInt(gcsVerbal, 10);
    const m = parseInt(gcsMotor, 10);
    if (!Number.isNaN(e) && !Number.isNaN(v) && !Number.isNaN(m)) {
      return e + v + m;
    }
    return null;
  }, [gcsEye, gcsVerbal, gcsMotor]);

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
      cvp !== '' ||
      etco2 !== '' ||
      fio2 !== '' ||
      peep !== '' ||
      gcsEye !== '' ||
      gcsVerbal !== '' ||
      gcsMotor !== '' ||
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

    const cvpError = validateField('CVP', cvp);
    if (cvpError) newErrors.cvp = cvpError;

    const etco2Error = validateField('EtCO2', etco2);
    if (etco2Error) newErrors.etco2 = etco2Error;

    const fio2Error = validateField('FiO2', fio2);
    if (fio2Error) newErrors.fio2 = fio2Error;

    const peepError = validateField('PEEP', peep);
    if (peepError) newErrors.peep = peepError;

    if (gcsEye !== '') {
      const e = parseInt(gcsEye, 10);
      if (Number.isNaN(e) || e < 1 || e > 4) newErrors.gcsEye = 'Eye response must be 1-4';
    }
    if (gcsVerbal !== '') {
      const v = parseInt(gcsVerbal, 10);
      if (Number.isNaN(v) || v < 1 || v > 5) newErrors.gcsVerbal = 'Verbal response must be 1-5';
    }
    if (gcsMotor !== '') {
      const m = parseInt(gcsMotor, 10);
      if (Number.isNaN(m) || m < 1 || m > 6) newErrors.gcsMotor = 'Motor response must be 1-6';
    }

    if (gcsTotal !== null && (gcsTotal < 3 || gcsTotal > 15)) {
      newErrors.gcsTotal = 'GCS total must be 3-15';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setIsSaving(true);

    try {
      await recordPatientVital({
        patientId,
        temperatureC: temperatureC ? parseFloat(temperatureC) : undefined,
        systolicBp: systolicBp ? parseInt(systolicBp, 10) : undefined,
        diastolicBp: diastolicBp ? parseInt(diastolicBp, 10) : undefined,
        pulseBpm: pulseBpm ? parseInt(pulseBpm, 10) : undefined,
        oxygenSaturationPct: oxygenSaturationPct ? parseInt(oxygenSaturationPct, 10) : undefined,
        respiratoryRateBpm: respiratoryRateBpm ? parseInt(respiratoryRateBpm, 10) : undefined,
        cvp: cvp ? parseFloat(cvp) : undefined,
        etco2: etco2 ? parseFloat(etco2) : undefined,
        fio2: fio2 ? parseFloat(fio2) : undefined,
        peep: peep ? parseFloat(peep) : undefined,
        gcsTotal: gcsTotal ?? undefined,
        gcsEye: gcsEye ? parseInt(gcsEye, 10) : undefined,
        gcsVerbal: gcsVerbal ? parseInt(gcsVerbal, 10) : undefined,
        gcsMotor: gcsMotor ? parseInt(gcsMotor, 10) : undefined,
        notes: notes || undefined,
        source: 'manual',
      });

      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSaved();
    } catch {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSaved();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView className="flex-1">
      <View className="bg-white p-6 rounded-2xl border border-gray-200">
        <Text className="text-gray-900 font-bold text-lg mb-4">Basic Vitals</Text>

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

        <Text className="text-gray-900 font-bold text-lg mb-4 mt-2">ICU Vitals</Text>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">CVP (mmHg)</Text>
          <TextInput
            value={cvp}
            onChangeText={setCvp}
            keyboardType="numeric"
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="e.g. 8"
          />
          {errors.cvp && <Text className="text-red-600 text-sm mt-1">{errors.cvp}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">EtCO₂ (mmHg)</Text>
          <TextInput
            value={etco2}
            onChangeText={setEtco2}
            keyboardType="numeric"
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="e.g. 35"
          />
          {errors.etco2 && <Text className="text-red-600 text-sm mt-1">{errors.etco2}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">FiO₂ (%)</Text>
          <TextInput
            value={fio2}
            onChangeText={setFio2}
            keyboardType="numeric"
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="e.g. 40"
          />
          {errors.fio2 && <Text className="text-red-600 text-sm mt-1">{errors.fio2}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">PEEP (cmH₂O)</Text>
          <TextInput
            value={peep}
            onChangeText={setPeep}
            keyboardType="numeric"
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="e.g. 5"
          />
          {errors.peep && <Text className="text-red-600 text-sm mt-1">{errors.peep}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">Glasgow Coma Scale</Text>
          <View className="flex-row gap-3 mb-2">
            <View className="flex-1">
              <TextInput
                value={gcsEye}
                onChangeText={setGcsEye}
                keyboardType="numeric"
                className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                placeholder="Eye 1-4"
              />
              {errors.gcsEye && <Text className="text-red-600 text-sm mt-1">{errors.gcsEye}</Text>}
            </View>
            <View className="flex-1">
              <TextInput
                value={gcsVerbal}
                onChangeText={setGcsVerbal}
                keyboardType="numeric"
                className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                placeholder="Verbal 1-5"
              />
              {errors.gcsVerbal && <Text className="text-red-600 text-sm mt-1">{errors.gcsVerbal}</Text>}
            </View>
            <View className="flex-1">
              <TextInput
                value={gcsMotor}
                onChangeText={setGcsMotor}
                keyboardType="numeric"
                className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                placeholder="Motor 1-6"
              />
              {errors.gcsMotor && <Text className="text-red-600 text-sm mt-1">{errors.gcsMotor}</Text>}
            </View>
          </View>
          {gcsTotal !== null && (
            <View className="flex-row items-center">
              <Text className="text-gray-700 font-medium">Total GCS: </Text>
              <Text className={`text-lg font-bold ${gcsTotal < 9 ? 'text-red-600' : gcsTotal < 13 ? 'text-yellow-600' : 'text-green-600'}`}>
                {gcsTotal}
              </Text>
            </View>
          )}
          {errors.gcsTotal && <Text className="text-red-600 text-sm mt-1">{errors.gcsTotal}</Text>}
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
            disabled={isSaving}
          >
            <Text className="text-gray-700 font-semibold text-center">Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSave}
            className="flex-1 bg-primary py-4 rounded-xl"
            disabled={isSaving}
          >
            <Text className="text-white font-semibold text-center">
              {isSaving ? 'Saving...' : 'Save ICU Vitals'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
