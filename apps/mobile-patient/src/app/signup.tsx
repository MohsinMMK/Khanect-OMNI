import { colors } from '../constants/colors';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Envelope, Lock, User } from 'phosphor-react-native';
import { FadeIn, StaggerContainer } from '../components/animations';
import { AnimatedPressable } from '../components/animations/AnimatedPressable';
import { useHaptics } from '../hooks/useHaptics';
import { useToast } from '../components/feedback/Toast';
import { buildSignupMetadata, getInitialSelectedTenant, type SignupTenant } from '../lib/signup';

export default function SignupScreen() {
  const router = useRouter();
  const haptics = useHaptics();
  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [tenants, setTenants] = useState<SignupTenant[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<SignupTenant | null>(null);
  const [loadingTenants, setLoadingTenants] = useState(true);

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
    if (!email || !password || !fullName) { 
      setError('Please fill in all fields'); 
      haptics.warning();
      return; 
    }
    if (password !== confirmPassword) { 
      setError('Passwords do not match'); 
      haptics.warning();
      return; 
    }
    if (password.length < 8) { 
      setError('Password must be at least 8 characters'); 
      haptics.warning();
      return; 
    }
    if (!selectedTenant) { 
      setError('Please select a healthcare provider'); 
      haptics.warning();
      return; 
    }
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
      if (authError) {
        setError(authError.message);
        haptics.error();
        showToast(authError.message, 'error');
      } else {
        haptics.success();
        showToast('Account created! Check your email.', 'success');
        Alert.alert('Account Created', 'Please check your email to verify.', [{ text: 'OK', onPress: () => router.replace('/login') }]);
      }
    } catch { 
      setError('An unexpected error occurred'); 
      haptics.error();
    }
    finally { setIsLoading(false); }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-screen-padding">
          <View className="flex-1 justify-center py-12">
            <FadeIn delay={0}>
              <Text className="text-headline-lg text-text dark:text-dark-text font-inter mb-2" maxFontSizeMultiplier={1.3}>
                Create account
              </Text>
              <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mb-8" maxFontSizeMultiplier={1.3}>
                Join Khanect for better healthcare
              </Text>
            </FadeIn>

            {error && (
              <FadeIn delay={0}>
                <View className="bg-error-soft dark:bg-error-dark-soft border border-error-soft rounded-xl p-4 mb-6" accessibilityRole="alert">
                  <Text className="text-error text-body-sm font-inter" maxFontSizeMultiplier={1.3}>{error}</Text>
                </View>
              </FadeIn>
            )}

            {/* Healthcare Provider Selection */}
            <FadeIn delay={60}>
              {loadingTenants ? (
                <View className="bg-surface-muted dark:bg-surface-dark-muted rounded-xl p-4 mb-6 items-center justify-center flex-row gap-2">
                  <ActivityIndicator size="small" color={colors.textMuted} />
                  <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>Loading healthcare providers...</Text>
                </View>
              ) : tenants.length === 0 ? (
                <View className="bg-error-soft dark:bg-error-dark-soft border border-error-soft rounded-xl p-4 mb-6">
                  <Text className="text-error text-body-sm font-inter" maxFontSizeMultiplier={1.3}>No healthcare providers available. Please try again later.</Text>
                </View>
              ) : tenants.length === 1 && selectedTenant ? (
                <View className="bg-surface dark:bg-surface-dark rounded-xl border border-border dark:border-border-dark p-4 mb-6">
                  <Text className="text-label-sm text-text-muted dark:text-dark-text-muted font-inter mb-1" maxFontSizeMultiplier={1.2}>Healthcare Provider</Text>
                  <Text className="text-body-md text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.3}>{selectedTenant.name}</Text>
                </View>
              ) : (
                <View className="mb-6">
                  <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-3" maxFontSizeMultiplier={1.2}>Select your healthcare provider</Text>
                  <View className="gap-3">
                    {tenants.map((tenant) => {
                      const isSelected = selectedTenant?.id === tenant.id;
                      return (
                        <AnimatedPressable
                          key={tenant.id}
                          scale={0.97}
                          hapticStyle="light"
                          className={`rounded-xl border px-4 py-3 ${
                            isSelected
                              ? 'border-primary dark:border-primary-dark bg-primary dark:bg-primary-dark'
                              : 'border-border dark:border-border-dark bg-surface dark:bg-surface-dark'
                          }`}
                          onPress={() => { haptics.light(); setSelectedTenant(tenant); }}
                          accessibilityRole="radio"
                          accessibilityLabel={tenant.name}
                          accessibilityState={{ selected: isSelected }}
                        >
                          <Text className={`font-inter font-semibold text-label-sm ${isSelected ? 'text-primary-foreground dark:text-primary-dark-foreground' : 'text-text dark:text-dark-text'}`} maxFontSizeMultiplier={1.2}>
                            {tenant.name}
                          </Text>
                          <Text className={`mt-1 text-micro font-inter ${isSelected ? 'text-primary-foreground/70' : 'text-text-muted dark:text-dark-text-muted'}`}>
                            {isSelected ? 'Selected provider' : 'Tap to choose this provider'}
                          </Text>
                        </AnimatedPressable>
                      );
                    })}
                  </View>
                </View>
              )}
            </FadeIn>

            <StaggerContainer staggerDelay={50}>
              <View className="gap-4 mb-6">
                <View>
                  <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2" maxFontSizeMultiplier={1.2}>Full Name</Text>
                  <View className="flex-row items-center bg-input dark:bg-dark-input rounded-xl border border-border dark:border-border-dark px-4 h-field-height">
                    <View className="mr-3"><User size={20} color={colors.iconMuted} /></View>
                    <TextInput
                      className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                      placeholder="Enter your full name"
                      placeholderTextColor={colors.textSubtle}
                      value={fullName}
                      onChangeText={setFullName}
                      accessibilityLabel="Full name"
                      maxFontSizeMultiplier={1.3}
                    />
                  </View>
                </View>
                <View>
                  <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2" maxFontSizeMultiplier={1.2}>Email</Text>
                  <View className="flex-row items-center bg-input dark:bg-dark-input rounded-xl border border-border dark:border-border-dark px-4 h-field-height">
                    <View className="mr-3"><Envelope size={20} color={colors.iconMuted} /></View>
                    <TextInput
                      className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                      placeholder="Enter your email"
                      placeholderTextColor={colors.textSubtle}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      accessibilityLabel="Email address"
                      maxFontSizeMultiplier={1.3}
                    />
                  </View>
                </View>
                <View>
                  <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2" maxFontSizeMultiplier={1.2}>Password</Text>
                  <View className="flex-row items-center bg-input dark:bg-dark-input rounded-xl border border-border dark:border-border-dark px-4 h-field-height">
                    <View className="mr-3"><Lock size={20} color={colors.iconMuted} /></View>
                    <TextInput
                      className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                      placeholder="Create a password"
                      placeholderTextColor={colors.textSubtle}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                      accessibilityLabel="Password"
                      maxFontSizeMultiplier={1.3}
                    />
                  </View>
                </View>
                <View>
                  <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2" maxFontSizeMultiplier={1.2}>Confirm Password</Text>
                  <View className="flex-row items-center bg-input dark:bg-dark-input rounded-xl border border-border dark:border-border-dark px-4 h-field-height">
                    <View className="mr-3"><Lock size={20} color={colors.iconMuted} /></View>
                    <TextInput
                      className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                      placeholder="Confirm your password"
                      placeholderTextColor={colors.textSubtle}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry
                      accessibilityLabel="Confirm password"
                      maxFontSizeMultiplier={1.3}
                    />
                  </View>
                </View>
              </View>
            </StaggerContainer>

            <FadeIn delay={300}>
              <TouchableOpacity
                className={`h-button-height rounded-pill items-center justify-center ${isLoading || loadingTenants || !selectedTenant ? 'bg-primary/50' : 'bg-primary dark:bg-primary-dark'}`}
                onPress={handleSignup}
                disabled={isLoading || loadingTenants || !selectedTenant}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Create account"
                style={Platform.select({
                  ios: {
                    shadowColor: '#101211',
                    shadowOffset: { width: 0, height: 4 },
                    shadowRadius: 12,
                    shadowOpacity: 0.08,
                  },
                  android: {
                    elevation: 4,
                  },
                })}
              >
                <Text className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-md" maxFontSizeMultiplier={1.2}>
                  {loadingTenants ? 'Loading...' : isLoading ? 'Creating account...' : 'Create Account'}
                </Text>
              </TouchableOpacity>
            </FadeIn>

            <FadeIn delay={360}>
              <View className="flex-row justify-center mt-8">
                <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>
                  Already have an account?{' '}
                </Text>
                <TouchableOpacity onPress={() => router.replace('/login')}>
                  <Text className="text-label-sm text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.3}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </FadeIn>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
