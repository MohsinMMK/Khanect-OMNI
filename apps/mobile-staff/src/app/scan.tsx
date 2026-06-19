import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { BarcodeScanningResult } from 'expo-camera/build/Camera.types';
import { scanBarcode } from '../lib/api/scan';
import type { ScanResult } from '../lib/api/types';

export default function ScanScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleBarCodeScanned = async (scanningResult: BarcodeScanningResult) => {
    if (scanned || loading) return;

    setScanned(true);
    setLoading(true);
    setError(null);

    try {
      const data = await scanBarcode(scanningResult.data);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan barcode');
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = () => {
    setScanned(false);
    setResult(null);
    setError(null);
  };

  const handleViewPatient = () => {
    if (result?.patient) {
      router.push(`/patient/${result.patient.id}`);
    }
  };

  if (!permission) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-500">Requesting camera permission...</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center p-6">
        <Text className="text-gray-900 text-lg font-semibold mb-2 text-center">
          Camera Access Required
        </Text>
        <Text className="text-gray-600 text-center mb-6">
          Allow camera access to scan patient wristbands
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-primary px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-semibold">Grant Permission</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (scanned && result) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <ScrollView className="flex-1 p-6">
          <Text className="text-2xl font-bold text-gray-900 mb-2">Patient Found</Text>
          <Text className="text-gray-600 mb-6">Wristband scanned successfully</Text>

          <View className="bg-white p-6 rounded-2xl border border-gray-200 mb-6">
            <View className="flex-row items-center mb-4">
              <View className="w-14 h-14 bg-primary-subtle rounded-full items-center justify-center mr-4">
                <Text className="text-primary-active text-xl font-bold">
                  {result.patient.first_name[0]}{result.patient.last_name[0]}
                </Text>
              </View>
              <View>
                <Text className="text-gray-900 text-xl font-semibold">
                  {result.patient.first_name} {result.patient.last_name}
                </Text>
                {result.patient.date_of_birth && (
                  <Text className="text-gray-500">
                    DOB: {new Date(result.patient.date_of_birth).toLocaleDateString()}
                  </Text>
                )}
              </View>
            </View>

            {result.patient.blood_group && (
              <View className="flex-row items-center mb-3">
                <Text className="text-gray-500 mr-2">Blood Type:</Text>
                <View className="bg-red-100 px-3 py-1 rounded-full">
                  <Text className="text-red-700 font-semibold">{result.patient.blood_group}</Text>
                </View>
              </View>
            )}

            {result.patient.allergies && (
              <View className="bg-yellow-50 p-3 rounded-xl mb-3">
                <Text className="text-yellow-800 font-medium mb-1">Allergies</Text>
                <Text className="text-yellow-700">{result.patient.allergies}</Text>
              </View>
            )}

            {result.currentBed && (
              <View className="flex-row items-center">
                <Text className="text-gray-500 mr-2">Location:</Text>
                <Text className="text-gray-900">Bed {result.currentBed.bed_number}</Text>
              </View>
            )}
          </View>

          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={handleViewPatient}
              className="flex-1 bg-primary py-4 rounded-xl"
            >
              <Text className="text-white font-semibold text-center">View Full Chart</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={resetScanner}
              className="flex-1 bg-white border border-gray-300 py-4 rounded-xl"
            >
              <Text className="text-gray-700 font-semibold text-center">Scan Again</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (scanned && error) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center p-6">
        <View className="bg-red-50 p-6 rounded-2xl mb-6 w-full">
          <Text className="text-red-800 text-lg font-semibold mb-2">Scan Failed</Text>
          <Text className="text-red-600">{error}</Text>
        </View>
        <TouchableOpacity
          onPress={resetScanner}
          className="bg-primary px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-semibold">Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <CameraView
        style={{ flex: 1 }}
        onBarcodeScanned={handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39'],
        }}
      >
        <View className="flex-1 items-center justify-center">
          <View className="w-64 h-64 border-2 border-white rounded-2xl opacity-70" />
          <Text className="text-white text-lg mt-6 opacity-80">
            {loading ? 'Processing...' : 'Point camera at wristband'}
          </Text>
        </View>
      </CameraView>
    </SafeAreaView>
  );
}
