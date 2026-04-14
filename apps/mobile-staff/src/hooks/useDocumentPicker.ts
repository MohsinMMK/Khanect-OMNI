import { useCallback, useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';

export type PickedDocument = {
  uri: string;
  name: string;
  mimeType: string | undefined;
  size: number | undefined;
};

export type UseDocumentPickerResult = {
  document: PickedDocument | null;
  isPicking: boolean;
  error: string | null;
  pickDocument: () => Promise<void>;
  reset: () => void;
};

/**
 * Reusable hook for picking a single document via expo-document-picker.
 */
export function useDocumentPicker(): UseDocumentPickerResult {
  const [document, setDocument] = useState<PickedDocument | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickDocument = useCallback(async () => {
    setIsPicking(true);
    setError(null);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) {
        setIsPicking(false);
        return;
      }

      const asset = result.assets[0];
      if (!asset) {
        setIsPicking(false);
        return;
      }

      setDocument({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType,
        size: asset.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to pick document');
    } finally {
      setIsPicking(false);
    }
  }, []);

  const reset = useCallback(() => {
    setDocument(null);
    setError(null);
    setIsPicking(false);
  }, []);

  return {
    document,
    isPicking,
    error,
    pickDocument,
    reset,
  };
}
