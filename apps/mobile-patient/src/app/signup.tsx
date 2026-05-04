import { colors } from '../constants/colors';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { buildSignupMetadata, getInitialSelectedTenant, type SignupTenant } from '../lib/signup';

export default function SignupScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [tenants, setTenants] = useState<SignupTenant[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<SignupTenant | null>(null);
  const [loadingTenants, setLoadingTenants] = useState(true);

  // Fetch available tenants on mount
  useEffect(() => {
    async function loadTenants() {
      try {
        const { data, error: rpcError } = await supabase.rpc('list_signup_tenants');
        if (rpcError) throw rpcError;
        const tenantList = (data || []) as SignupTenant[];
        setTenants(tenantList);
        setSelectedTenant(getInitialSelectedTenant(tenantList));
      } catch (err) {
        console.error('Failed to load tenants:', err);
        setError('Unable to load signup options. Please try again.');
      } finally {
        setLoadingTenants(false);
      }
    }
    loadTenants();
  }, []);

  const handleSignup = async () => {
    if (!email || !password || !fullName) { setError('Please fill in all fields'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    if (!selectedTenant) { setError('Please select a healthcare provider'); return; }
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { 
          data: buildSignupMetadata({
            fullName,
            tenantId: selectedTenant.id,
          }),
        },
      });
      if (authError) setError(authError.message);
      else Alert.alert('Account Created', 'Please check your email to verify.', [{ text: 'OK', onPress: () => router.replace('/login') }]);
    } catch { setError('An unexpected error occurred'); }
    finally { setIsLoading(false); }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6">
          <View className="flex-1 justify-center py-12">
            <Text className="text-3xl font-bold text-gray-900 mb-2">Create account</Text>
            <Text className="text-gray-600 mb-8">Join Khanect for better healthcare</Text>
            {error && (
              <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                <Text className="text-red-600 text-sm">{error}</Text>
              </View>
            )}

            {/* Healthcare Provider Selection */}
            {loadingTenants ? (
              <View className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6">
                <View className="flex-row items-center justify-center">
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text className="text-gray-600 ml-2">Loading healthcare providers...</Text>
                </View>
              </View>
            ) : tenants.length === 0 ? (
              <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                <Text className="text-red-600 text-sm">No healthcare providers available. Please try again later.</Text>
              </View>
            ) : tenants.length === 1 && selectedTenant ? (
              <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <Text className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">Healthcare Provider</Text>
                <Text className="text-gray-900 font-medium">{selectedTenant.name}</Text>
                <Text className="text-gray-500 text-xs mt-1">
                  Automatically selected because it is the only available provider.
                </Text>
              </View>
            ) : (
              <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <Text className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">Healthcare Provider</Text>
                <Text className="text-gray-900 font-medium mb-3">Select your healthcare provider</Text>
                <View className="gap-3">
                  {tenants.map((tenant) => {
                    const isSelected = selectedTenant?.id === tenant.id;
                    return (
                      <TouchableOpacity
                        key={tenant.id}
                        className={`rounded-xl border px-4 py-3 ${
                          isSelected ? 'border-blue-500 bg-white' : 'border-blue-100 bg-blue-50'
                        }`}
                        onPress={() => setSelectedTenant(tenant)}
                      >
                        <Text className={`font-medium ${isSelected ? 'text-blue-700' : 'text-gray-900'}`}>
                          {tenant.name}
                        </Text>
                        <Text className="mt-1 text-xs text-gray-500">
                          {isSelected ? 'Selected provider' : 'Tap to choose this provider'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            <View className="space-y-4">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Full Name</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                  placeholder="Enter your full name"
                  placeholderTextColor={colors.mutedForeground}
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                  placeholder="Enter your email"
                  placeholderTextColor={colors.mutedForeground}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                  placeholder="Create a password"
                  placeholderTextColor={colors.mutedForeground}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Confirm Password</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                  placeholder="Confirm your password"
                  placeholderTextColor={colors.mutedForeground}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
              </View>
              <TouchableOpacity
                className={`py-4 rounded-xl ${isLoading || loadingTenants || !selectedTenant ? 'bg-primary/50' : 'bg-primary'}`}
                onPress={handleSignup}
                disabled={isLoading || loadingTenants || !selectedTenant}
              >
                <Text className="text-white font-semibold text-center">
                  {loadingTenants ? 'Loading...' : isLoading ? 'Creating account...' : 'Create Account'}
                </Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row justify-center mt-8">
              <Text className="text-gray-600">Already have an account? </Text>
              <TouchableOpacity onPress={() => router.replace('/login')}>
                <Text className="text-primary font-semibold">Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
