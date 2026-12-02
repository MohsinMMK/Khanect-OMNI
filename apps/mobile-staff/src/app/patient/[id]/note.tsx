import { colors } from '../../../constants/colors';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Suspense, useMemo } from 'react';
import { usePatientRecordQuery } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../../lib/data-layer/runtime';
import { NoteForm } from '../../../components/notes/NoteForm';

const runtime = createMobileStaffRuntime();

function NoteScreenContent({ patientId, noteId }: { patientId: string; noteId?: string }) {
  const router = useRouter();
  const { data: record } = usePatientRecordQuery(runtime, patientId);

  const note = useMemo(() => {
    if (!noteId) return undefined;
    return record.clinicalNotes?.find((n) => n.id === noteId);
  }, [record.clinicalNotes, noteId]);

  return (
    <View className="flex-1 p-6">
      <View className="flex-row items-center mb-6">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Text className="text-primary font-medium">&larr; Back</Text>
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-900">Clinical Note</Text>
      </View>

      <NoteForm
        patientId={patientId}
        note={note}
        onSaved={() => router.back()}
        onCancel={() => router.back()}
      />
    </View>
  );
}

export default function ClinicalNoteScreen() {
  const router = useRouter();
  const { id: patientId } = useLocalSearchParams<{ id: string }>();
  const params = useLocalSearchParams<{ noteId?: string }>();
  const noteId = params.noteId;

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
        <NoteScreenContent patientId={patientId} noteId={noteId} />
      </Suspense>
    </SafeAreaView>
  );
}
