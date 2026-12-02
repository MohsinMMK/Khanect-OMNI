import { colors } from '../../../constants/colors';
import { View, Text, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { EmptyState } from '@khanect/shared/mobile-ui';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Suspense, useCallback, useState } from 'react';
import { usePatientRecordQuery } from '@khanect/data-layer';
import type { PatientRecordDetail } from '@khanect/data-layer';
import { DiagnosisList } from '../../../components/diagnoses/DiagnosisList';
import { MedicationList } from '../../../components/mar/MedicationList';
import { createMobileStaffRuntime } from '../../../lib/data-layer/runtime';

const runtime = createMobileStaffRuntime();

function calculateAge(dob?: string | null): string {
  if (!dob) return 'Unknown';
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return `${age} y.o.`;
}

interface PatientChartContentProps {
  patientId: string;
  activeTab: 'overview' | 'vitals' | 'notes' | 'diagnoses' | 'mar' | 'appointments' | 'tasks';
  onRefresh: () => Promise<void>;
}

function PatientChartContent({ patientId, activeTab, onRefresh }: PatientChartContentProps) {
  const router = useRouter();
  const { data: record, refetch } = usePatientRecordQuery(runtime, patientId);

  const handleRefresh = useCallback(async () => {
    await refetch();
    await onRefresh();
  }, [refetch, onRefresh]);

  const patient = record.patient;
  const appointments = record.appointments ?? [];
  const tasks = record.tasks ?? [];
  const vitals = record.vitals ?? [];
  const clinicalNotes = record.clinicalNotes ?? [];

  return (
    <ScrollView
      className="flex-1"
      refreshControl={<RefreshControl refreshing={false} onRefresh={handleRefresh} />}
    >
      <View className="p-6">
        <TouchableOpacity onPress={() => router.back()} className="mb-4">
          <Text className="text-primary font-medium">&larr; Back</Text>
        </TouchableOpacity>

        <View className="bg-white p-6 rounded-2xl border border-gray-200 mb-4">
          <View className="flex-row items-center mb-4">
            <View className="w-16 h-16 bg-primary-subtle rounded-full items-center justify-center mr-4">
              <Text className="text-primary-active text-2xl font-bold">
                {patient.first_name[0]}{patient.last_name[0]}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-gray-900 text-xl font-bold">
                {patient.first_name} {patient.last_name}
              </Text>
              <Text className="text-gray-500 text-sm">ID: {patient.id.slice(0, 8)}</Text>
            </View>
          </View>

          <View className="flex-row flex-wrap gap-3">
            {patient.blood_group && (
              <View className="bg-red-50 px-3 py-1.5 rounded-full">
                <Text className="text-red-700 font-medium">{patient.blood_group}</Text>
              </View>
            )}
            {patient.date_of_birth && (
              <View className="bg-gray-100 px-3 py-1.5 rounded-full">
                <Text className="text-gray-700">{calculateAge(patient.date_of_birth)}</Text>
              </View>
            )}
            {patient.currentBed && (
              <View className="bg-primary-subtle px-3 py-1.5 rounded-full">
                <Text className="text-primary-active">Bed {patient.currentBed.bed_number}</Text>
              </View>
            )}
          </View>
        </View>

        {patient.allergies && (
          <View className="bg-yellow-50 p-4 rounded-2xl border border-yellow-200 mb-4">
            <Text className="text-yellow-800 font-semibold mb-1">Allergies</Text>
            <Text className="text-yellow-700">{patient.allergies}</Text>
          </View>
        )}

        {activeTab === 'vitals' && (
          <View>
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-gray-900 font-semibold text-lg">Vitals</Text>
              <TouchableOpacity
                onPress={() => router.push(`/patient/${patientId}/vitals`)}
                className="bg-primary px-4 py-2 rounded-lg"
              >
                <Text className="text-white font-medium">+ Record</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push(`/patient/${patientId}/icu-vitals`)}
                className="bg-orange-600 px-4 py-2 rounded-lg ml-2"
              >
                <Text className="text-white font-medium">ICU</Text>
              </TouchableOpacity>
            </View>

            {vitals.length === 0 ? (
              <EmptyState persona="staff" title="No active items" body="No vitals recorded yet. Tap + to add the first reading." />
            ) : (
              <View className="bg-white p-4 rounded-2xl border border-gray-200">
                {vitals.map((vital) => (
                  <View key={vital.id} className="py-3 border-b border-gray-100 last:border-0">
                    <Text className="text-gray-500 text-xs mb-1">
                      {new Date(vital.recordedAt).toLocaleString()}
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                      {vital.temperatureC !== null && (
                        <View className="bg-gray-100 px-2 py-1 rounded">
                          <Text className="text-gray-700 text-xs">Temp: {vital.temperatureC}°C</Text>
                        </View>
                      )}
                      {(vital.systolicBp !== null || vital.diastolicBp !== null) && (
                        <View className="bg-gray-100 px-2 py-1 rounded">
                          <Text className="text-gray-700 text-xs">
                            BP: {vital.systolicBp ?? '--'}/{vital.diastolicBp ?? '--'}
                          </Text>
                        </View>
                      )}
                      {vital.pulseBpm !== null && (
                        <View className="bg-gray-100 px-2 py-1 rounded">
                          <Text className="text-gray-700 text-xs">Pulse: {vital.pulseBpm} bpm</Text>
                        </View>
                      )}
                      {vital.oxygenSaturationPct !== null && (
                        <View className="bg-gray-100 px-2 py-1 rounded">
                          <Text className="text-gray-700 text-xs">SpO₂: {vital.oxygenSaturationPct}%</Text>
                        </View>
                      )}
                      {vital.respiratoryRateBpm !== null && (
                        <View className="bg-gray-100 px-2 py-1 rounded">
                          <Text className="text-gray-700 text-xs">RR: {vital.respiratoryRateBpm} bpm</Text>
                        </View>
                      )}
                    </View>
                    {vital.notes && <Text className="text-gray-600 text-sm mt-2">{vital.notes}</Text>}
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {activeTab === 'notes' && (
          <View>
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-gray-900 font-semibold text-lg">Clinical Notes</Text>
              <TouchableOpacity
                onPress={() => router.push(`/patient/${patientId}/note`)}
                className="bg-primary px-4 py-2 rounded-lg"
              >
                <Text className="text-white font-medium">+ Write</Text>
              </TouchableOpacity>
            </View>

            {clinicalNotes.length === 0 ? (
              <EmptyState persona="staff" title="No active items" body="No clinical notes yet. Tap + to write a SOAP note." />
            ) : (
              <View className="bg-white p-4 rounded-2xl border border-gray-200">
                {clinicalNotes.map((note) => (
                  <View key={note.id} className="py-3 border-b border-gray-100 last:border-0">
                    <View className="flex-row justify-between items-start mb-1">
                      <Text className="text-gray-900 font-medium flex-1">{note.title}</Text>
                      <View className="bg-primary-subtle px-2 py-0.5 rounded ml-2">
                        <Text className="text-primary-active text-xs capitalize">{note.noteType}</Text>
                      </View>
                    </View>
                    <Text className="text-gray-500 text-xs mb-1">
                      {note.authorName || 'Unknown'} • {new Date(note.recordedAt).toLocaleString()}
                    </Text>
                    <Text className="text-gray-600 text-sm" numberOfLines={3}>{note.body}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {activeTab === 'diagnoses' && (
          <View>
            <Text className="text-gray-900 font-semibold text-lg mb-4">Diagnoses</Text>
            <DiagnosisList diagnoses={record.diagnoses ?? []} />
          </View>
        )}

        {activeTab === 'mar' && (
          <View>
            <Text className="text-gray-900 font-semibold text-lg mb-4">Medications</Text>
            <MedicationList patientId={patientId} />
          </View>
        )}

        {activeTab === 'overview' && (
          <View className="bg-white p-4 rounded-2xl border border-gray-200">
            <Text className="text-gray-900 font-semibold mb-3">Contact Information</Text>

            {patient.phone && (
              <View className="flex-row mb-2">
                <Text className="text-gray-500 w-20">Phone:</Text>
                <Text className="text-gray-900 flex-1">{patient.phone}</Text>
              </View>
            )}

            {patient.email && (
              <View className="flex-row mb-2">
                <Text className="text-gray-500 w-20">Email:</Text>
                <Text className="text-gray-900 flex-1">{patient.email}</Text>
              </View>
            )}

            {patient.address && (
              <View className="flex-row mb-2">
                <Text className="text-gray-500 w-20">Address:</Text>
                <Text className="text-gray-900 flex-1">{patient.address}</Text>
              </View>
            )}

            {(patient.emergency_contact_name || patient.emergency_contact_phone) && (
              <>
                <Text className="text-gray-900 font-semibold mt-4 mb-3">Emergency Contact</Text>
                {patient.emergency_contact_name && (
                  <View className="flex-row mb-2">
                    <Text className="text-gray-500 w-20">Name:</Text>
                    <Text className="text-gray-900 flex-1">{patient.emergency_contact_name}</Text>
                  </View>
                )}
                {patient.emergency_contact_phone && (
                  <View className="flex-row mb-2">
                    <Text className="text-gray-500 w-20">Phone:</Text>
                    <Text className="text-gray-900 flex-1">{patient.emergency_contact_phone}</Text>
                  </View>
                )}
              </>
            )}
          </View>
        )}

        {activeTab === 'appointments' && (
          <View className="bg-white p-4 rounded-2xl border border-gray-200">
            <Text className="text-gray-900 font-semibold mb-3">Recent Appointments</Text>

            {appointments.length === 0 ? (
              <Text className="text-gray-500">No appointments found</Text>
            ) : (
              appointments.map((apt) => (
                <View key={apt.id} className="py-3 border-b border-gray-100 last:border-0">
                  <View className="flex-row justify-between items-start mb-1">
                    <Text className="text-gray-900 font-medium">{apt.reason || 'Appointment'}</Text>
                    <View className={`px-2 py-0.5 rounded ${
                      apt.status === 'completed' ? 'bg-success-subtle' :
                      apt.status === 'confirmed' ? 'bg-primary-subtle' :
                      apt.status === 'cancelled' ? 'bg-red-100' : 'bg-gray-100'
                    }`}>
                      <Text className={`text-xs ${
                        apt.status === 'completed' ? 'text-success' :
                        apt.status === 'confirmed' ? 'text-primary-active' :
                        apt.status === 'cancelled' ? 'text-red-700' : 'text-gray-700'
                      }`}>
                        {apt.status}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-gray-500 text-sm">
                    {new Date(apt.scheduled_at).toLocaleString()}
                  </Text>
                  {apt.notes && <Text className="text-gray-600 text-sm mt-1">{apt.notes}</Text>}
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'tasks' && (
          <View className="bg-white p-4 rounded-2xl border border-gray-200">
            <Text className="text-gray-900 font-semibold mb-3">Related Tasks</Text>

            {tasks.length === 0 ? (
              <Text className="text-gray-500">No tasks found</Text>
            ) : (
              tasks.map((task) => (
                <View key={task.id} className="py-3 border-b border-gray-100 last:border-0">
                  <View className="flex-row justify-between items-start mb-1">
                    <Text className="text-gray-900 font-medium flex-1">{task.title}</Text>
                    <View className={`px-2 py-0.5 rounded ml-2 ${
                      task.priority === 'urgent' ? 'bg-red-100' :
                      task.priority === 'high' ? 'bg-orange-100' : 'bg-gray-100'
                    }`}>
                      <Text className={`text-xs ${
                        task.priority === 'urgent' ? 'text-red-700' :
                        task.priority === 'high' ? 'text-orange-700' : 'text-gray-700'
                      }`}>
                        {task.priority}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row items-center">
                    <View className={`px-2 py-0.5 rounded mr-2 ${
                      task.status === 'pending' ? 'bg-yellow-100' :
                      task.status === 'in_progress' ? 'bg-primary-subtle' : 'bg-success-subtle'
                    }`}>
                      <Text className={`text-xs ${
                        task.status === 'pending' ? 'text-yellow-700' :
                        task.status === 'in_progress' ? 'text-primary-active' : 'text-success'
                      }`}>
                        {task.status}
                      </Text>
                    </View>
                    {task.due_at && (
                      <Text className="text-gray-500 text-xs">
                        Due: {new Date(task.due_at).toLocaleDateString()}
                      </Text>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

export default function PatientChartScreen() {
  const router = useRouter();
  const { id: patientId } = useLocalSearchParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'overview' | 'vitals' | 'notes' | 'diagnoses' | 'mar' | 'appointments' | 'tasks'>('overview');

  const onRefresh = useCallback(async () => {
    // no-op: refetch is handled inside PatientChartContent via the query hook
  }, []);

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
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2 px-6 pt-4 pb-2">
        {(['overview', 'vitals', 'notes', 'diagnoses', 'mar', 'appointments', 'tasks'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-full ${activeTab === tab ? 'bg-primary' : 'bg-white border border-gray-200'}`}
          >
            <Text className={activeTab === tab ? 'text-white font-medium capitalize' : 'text-gray-700 capitalize'}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Suspense
        fallback={
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        }
      >
        <PatientChartContent
          patientId={patientId}
          activeTab={activeTab}
          onRefresh={onRefresh}
        />
      </Suspense>
    </SafeAreaView>
  );
}
