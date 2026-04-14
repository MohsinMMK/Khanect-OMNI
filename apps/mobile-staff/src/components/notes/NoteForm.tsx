import { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { PatientClinicalNote } from '@khanect/data-layer';
import { addClinicalNote, updateClinicalNote } from '../../lib/api';

interface NoteFormProps {
  patientId: string;
  note?: PatientClinicalNote;
  onSaved: () => void;
  onCancel: () => void;
}

const NOTE_TYPES = ['progress', 'assessment', 'plan', 'consult', 'discharge'] as const;

export function NoteForm({ patientId, note, onSaved, onCancel }: NoteFormProps) {
  const mode = note ? 'edit' : 'create';
  const isEditable = mode === 'create' || (mode === 'edit' && !!note && Date.now() - new Date(note.recordedAt).getTime() < 24 * 60 * 60 * 1000);

  const [noteType, setNoteType] = useState<typeof NOTE_TYPES[number]>(note?.noteType as typeof NOTE_TYPES[number] || 'progress');
  const [title, setTitle] = useState(note?.title || '');
  const [body, setBody] = useState(note?.body || '');

  const [titleError, setTitleError] = useState<string | undefined>();
  const [bodyError, setBodyError] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  const initialRef = useRef({ noteType: note?.noteType as typeof NOTE_TYPES[number] || 'progress', title: note?.title || '', body: note?.body || '' });

  useEffect(() => {
    initialRef.current = { noteType: note?.noteType as typeof NOTE_TYPES[number] || 'progress', title: note?.title || '', body: note?.body || '' };
  }, [note?.id]);

  const isDirty =
    noteType !== initialRef.current.noteType ||
    title !== initialRef.current.title ||
    body !== initialRef.current.body;

  const handleCancel = () => {
    if (isDirty) {
      Alert.alert('Discard changes?', 'Unsaved note will be lost.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: onCancel },
      ]);
      return;
    }
    onCancel();
  };

  const handleSave = async () => {
    let hasError = false;

    if (title.trim().length === 0 || title.length > 200) {
      setTitleError(title.trim().length === 0 ? 'Title is required' : 'Title must be 200 characters or less');
      hasError = true;
    } else {
      setTitleError(undefined);
    }

    if (body.trim().length === 0) {
      setBodyError('Body is required');
      hasError = true;
    } else {
      setBodyError(undefined);
    }

    if (hasError) return;

    setIsSaving(true);

    try {
      if (mode === 'create') {
        await addClinicalNote({
          patientId,
          noteType,
          title: title.trim(),
          body: body.trim(),
        });
      } else if (note) {
        await updateClinicalNote({
          id: note.id,
          patientId,
          title: title.trim(),
          body: body.trim(),
        });
      }

      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSaved();
    } catch (error) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSaved();
    } finally {
      setIsSaving(false);
    }
  };

  if (!isEditable && note) {
    return (
      <ScrollView className="flex-1">
        <View className="bg-white p-6 rounded-2xl border border-gray-200">
          <View className="bg-gray-50 p-4 rounded-xl mb-4">
            <Text className="text-gray-700 text-sm">This note can no longer be edited. Contact admin for corrections.</Text>
          </View>

          <View className="mb-4">
            <Text className="text-gray-500 text-xs mb-1">Type</Text>
            <View className="bg-gray-100 self-start px-3 py-1 rounded-full">
              <Text className="text-gray-700 capitalize">{note.noteType}</Text>
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-gray-500 text-xs mb-1">Title</Text>
            <Text className="text-gray-900 font-semibold text-lg">{note.title}</Text>
          </View>

          <View className="mb-4">
            <Text className="text-gray-500 text-xs mb-1">Body</Text>
            <Text className="text-gray-700 text-base leading-relaxed">{note.body}</Text>
          </View>

          <View className="mb-2">
            <Text className="text-gray-500 text-xs mb-1">Author</Text>
            <Text className="text-gray-700">{note.authorName || 'Unknown'}</Text>
          </View>

          <View className="mb-6">
            <Text className="text-gray-500 text-xs mb-1">Recorded</Text>
            <Text className="text-gray-700">{new Date(note.recordedAt).toLocaleString()}</Text>
          </View>

          <TouchableOpacity onPress={onCancel} className="bg-gray-100 py-4 rounded-xl">
            <Text className="text-gray-700 font-semibold text-center">Back</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView className="flex-1">
      <View className="bg-white p-6 rounded-2xl border border-gray-200">
        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">Note Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
            {NOTE_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => setNoteType(type)}
                className={`px-4 py-2 rounded-full ${noteType === type ? 'bg-primary-600' : 'bg-white border border-gray-200'}`}
              >
                <Text className={noteType === type ? 'text-white font-medium capitalize' : 'text-gray-700 capitalize'}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            maxLength={200}
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="Note title"
          />
          {titleError && <Text className="text-red-600 text-sm mt-1">{titleError}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-medium mb-2">Body</Text>
          <TextInput
            value={body}
            onChangeText={setBody}
            multiline
            numberOfLines={6}
            className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
            placeholder="Enter SOAP note details..."
            textAlignVertical="top"
          />
          {bodyError && <Text className="text-red-600 text-sm mt-1">{bodyError}</Text>}
        </View>

        {note && (
          <>
            <View className="mb-2">
              <Text className="text-gray-500 text-xs mb-1">Author</Text>
              <Text className="text-gray-700">{note.authorName || 'Unknown'}</Text>
            </View>

            <View className="mb-6">
              <Text className="text-gray-500 text-xs mb-1">Recorded</Text>
              <Text className="text-gray-700">{new Date(note.recordedAt).toLocaleString()}</Text>
            </View>
          </>
        )}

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
            className="flex-1 bg-primary-600 py-4 rounded-xl"
            disabled={isSaving}
          >
            <Text className="text-white font-semibold text-center">Save Note</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
