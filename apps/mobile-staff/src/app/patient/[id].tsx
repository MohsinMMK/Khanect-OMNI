import { View, Text, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useCallback, useEffect } from 'react';
import { fetchPatient, PatientDetail } from '../../lib/api';

export default function PatientChartScreen() {
  const router = useRouter();
  const { id: patientId } = useLocalSearchParams<{ id: string }>();
  const [patient, setPatient] = useState<PatientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'tasks'>('overview');

  const loadPatient = useCallback(async () => {
    if (!patientId) return;
    
    try {
      setError(null);
      const data = await fetchPatient(patientId);
      setPatient(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load patient');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [patientId]);

  useEffect(() => {
    loadPatient();
  }, [loadPatient]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPatient();
  }, [loadPatient]);

  const calculateAge = (dob?: string) => {
    if (!dob) return 'Unknown';
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return `${age} y.o.`;
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#2563eb" />
      </SafeAreaView>
    );
  }

  if (error || !patient) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center p-6">
        <Text className="text-red-600 text-lg font-semibold mb-2">Error</Text>
        <Text className="text-gray-600 mb-6">{error || 'Patient not found'}</Text>
        <TouchableOpacity onPress={() => router.back()} className="bg-primary-600 px-6 py-3 rounded-xl">
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View className="p-6">
          <TouchableOpacity onPress={() => router.back()} className="mb-4">
            <Text className="text-primary-600 font-medium">&larr; Back</Text>
          </TouchableOpacity>

          <View className="bg-white p-6 rounded-2xl border border-gray-200 mb-4">
            <View className="flex-row items-center mb-4">
              <View className="w-16 h-16 bg-primary-100 rounded-full items-center justify-center mr-4">
                <Text className="text-primary-700 text-2xl font-bold">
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
                <View className="bg-blue-50 px-3 py-1.5 rounded-full">
                  <Text className="text-blue-700">Bed {patient.currentBed.bed_number}</Text>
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

          <View className="flex-row gap-2 mb-4">
            {(['overview', 'appointments', 'tasks'] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full ${activeTab === tab ? 'bg-primary-600' : 'bg-white border border-gray-200'}`}
              >
                <Text className={activeTab === tab ? 'text-white font-medium capitalize' : 'text-gray-700 capitalize'}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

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
              
              {patient.appointments.length === 0 ? (
                <Text className="text-gray-500">No appointments found</Text>
              ) : (
                patient.appointments.map((apt) => (
                  <View key={apt.id} className="py-3 border-b border-gray-100 last:border-0">
                    <View className="flex-row justify-between items-start mb-1">
                      <Text className="text-gray-900 font-medium">{apt.reason || 'Appointment'}</Text>
                      <View className={`px-2 py-0.5 rounded ${
                        apt.status === 'completed' ? 'bg-green-100' :
                        apt.status === 'confirmed' ? 'bg-blue-100' :
                        apt.status === 'cancelled' ? 'bg-red-100' : 'bg-gray-100'
                      }`}>
                        <Text className={`text-xs ${
                          apt.status === 'completed' ? 'text-green-700' :
                          apt.status === 'confirmed' ? 'text-blue-700' :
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
              
              {patient.tasks.length === 0 ? (
                <Text className="text-gray-500">No tasks found</Text>
              ) : (
                patient.tasks.map((task) => (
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
                        task.status === 'in_progress' ? 'bg-blue-100' : 'bg-green-100'
                      }`}>
                        <Text className={`text-xs ${
                          task.status === 'pending' ? 'text-yellow-700' :
                          task.status === 'in_progress' ? 'text-blue-700' : 'text-green-700'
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
    </SafeAreaView>
  );
}
