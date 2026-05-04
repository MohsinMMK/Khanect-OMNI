import { colors } from '../../constants/colors';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StaffScreenShell } from '../../components/staff-screen-shell';
import { useDocumentPicker } from '../../hooks/useDocumentPicker';

/**
 * Placeholder claims document upload screen for MOB-06 / BILL-02.
 *
 * Demonstrates expo-document-picker integration for staff claim documents.
 */
export default function ClaimsUploadScreen() {
  const { document, isPicking, error, pickDocument, reset } = useDocumentPicker();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="p-6 flex-1">
        <StaffScreenShell title="Upload Claim Document" subtitle="Select a document to attach">
          <View className="mt-4">
            <TouchableOpacity
              onPress={pickDocument}
              disabled={isPicking}
              className="bg-primary p-4 rounded-xl items-center disabled:opacity-60"
              activeOpacity={0.8}
            >
              {isPicking ? (
                <ActivityIndicator color={colors.primaryForeground} />
              ) : (
                <Text className="text-white font-semibold text-base">Pick Document</Text>
              )}
            </TouchableOpacity>

            {error && (
              <View className="mt-4 p-3 bg-red-100 rounded-lg">
                <Text className="text-red-700 text-sm">{error}</Text>
              </View>
            )}

            {document && (
              <View className="mt-4 p-4 bg-white rounded-xl border border-gray-200">
                <Text className="text-gray-900 font-semibold mb-1">{document.name}</Text>
                <Text className="text-gray-500 text-sm mb-3">
                  {document.mimeType ?? 'Unknown type'}
                  {typeof document.size === 'number' ? ` · ${(document.size / 1024).toFixed(1)} KB` : ''}
                </Text>
                <TouchableOpacity
                  onPress={reset}
                  className="self-start bg-gray-100 px-3 py-2 rounded-lg"
                >
                  <Text className="text-gray-700 text-sm font-medium">Remove</Text>
                </TouchableOpacity>
              </View>
            )}

            {!document && !error && !isPicking && (
              <View className="mt-6 p-4 bg-primary-subtle rounded-xl">
                <Text className="text-primary-active text-sm">
                  Tap the button above to select a claim document from your device.
                </Text>
              </View>
            )}
          </View>
        </StaffScreenShell>
      </View>
    </SafeAreaView>
  );
}
