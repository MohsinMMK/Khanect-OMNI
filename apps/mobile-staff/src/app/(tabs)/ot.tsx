import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';

interface OTAssignment {
  id: string;
  room_name: string;
  schedule_date: string;
  start_time: string;
  end_time: string;
  procedure_name: string;
  role: string;
  status: string;
}

export default function OTScheduleScreen() {
  const [assignments, setAssignments] = useState<OTAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: wire to API
    setTimeout(() => {
      setAssignments([
        { id: '1', room_name: 'OT-1', schedule_date: '2026-05-09', start_time: '08:00', end_time: '10:00', procedure_name: 'Appendectomy', role: 'surgeon', status: 'scheduled' },
        { id: '2', room_name: 'OT-2', schedule_date: '2026-05-09', start_time: '14:00', end_time: '16:00', procedure_name: 'Hernia repair', role: 'assistant', status: 'scheduled' },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-6">
        <Text className="text-xl font-bold text-gray-900 mb-4">OT Schedule</Text>
        {assignments.length === 0 && (
          <View className="bg-white p-6 rounded-2xl border border-gray-200 items-center">
            <Text className="text-gray-500 text-sm">No OT assignments found.</Text>
          </View>
        )}
        {assignments.map((a) => (
          <View key={a.id} className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-gray-900 font-semibold">{a.room_name}</Text>
              <View className={`px-2 py-1 rounded-full ${a.status === 'in_progress' ? 'bg-red-100' : 'bg-yellow-100'}`}>
                <Text className={`text-xs font-medium ${a.status === 'in_progress' ? 'text-red-700' : 'text-yellow-700'}`}>
                  {a.status}
                </Text>
              </View>
            </View>
            <Text className="text-gray-700 text-sm mb-1">{a.procedure_name}</Text>
            <Text className="text-gray-500 text-xs">{a.schedule_date} · {a.start_time} — {a.end_time}</Text>
            <Text className="text-gray-500 text-xs mt-1 capitalize">Role: {a.role}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
