# Phase 18: Patient Mobile App (AI-native UX) - Implementation Plan
Last Updated: 2026-02-26


> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build high-quality patient mobile experience with secure access, fast booking, and offline-first design

**Architecture:** Expo Router file-based navigation with bottom tabs, TanStack Query for server state, Zustand for client state, direct Supabase client with RLS

**Tech Stack:** Expo 52, React Native 0.76, NativeWind v4, TanStack Query v5, Zustand v5

---

## Task 1: Install Core Dependencies

**Files:** `apps/mobile-patient/package.json`

**Step 1: Add dependencies**

```json
{
  "dependencies": {
    "@khanect/shared": "workspace:*",
    "@react-native-async-storage/async-storage": "^1.23.1",
    "@supabase/supabase-js": "^2.93.3",
    "@tanstack/react-query": "^5.62.0",
    "date-fns": "^4.1.0",
    "expo-local-authentication": "~15.0.0",
    "expo-notifications": "~0.29.0",
    "lucide-react-native": "^0.454.0",
    "zustand": "^5.0.0"
  }
}
```

**Step 2: Install**

Run: `cd apps/mobile-patient && bun install`

**Step 3: Commit**

```bash
git add apps/mobile-patient/package.json && git commit -m "feat(mobile-patient): add core dependencies"
```

---

## Task 2: Create Supabase Client

**Files:** `apps/mobile-patient/src/lib/supabase.ts`

**Step 1: Create file**

```typescript
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import type { Database } from '@khanect/shared/supabase';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

const ExpoSecureStoreAdapter = {
  getItem: async (key: string) => {
    try { return await SecureStore.getItemAsync(key); } catch { return null; }
  },
  setItem: async (key: string, value: string) => {
    try { await SecureStore.setItemAsync(key, value); } catch {}
  },
  removeItem: async (key: string) => {
    try { await SecureStore.deleteItemAsync(key); } catch {}
  },
};

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/lib/supabase.ts && git commit -m "feat(mobile-patient): create supabase client"
```

---

## Task 3: Create Auth Store

**Files:** `apps/mobile-patient/src/stores/authStore.ts`

**Step 1: Create file**

```typescript
import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  signOut: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null, isAuthenticated: false });
  },
  initializeAuth: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    set({ session, user: session?.user ?? null, isAuthenticated: !!session, isLoading: false });
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null, isAuthenticated: !!session });
    });
  },
}));
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/stores/authStore.ts && git commit -m "feat(mobile-patient): create auth store"
```

---

## Task 4: Create Root Layout with Providers

**Files:** 
- `apps/mobile-patient/src/components/providers/QueryProvider.tsx`
- `apps/mobile-patient/src/app/_layout.tsx`

**Step 1: Create QueryProvider**

```typescript
// apps/mobile-patient/src/components/providers/QueryProvider.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 30 } }
  }));
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
```

**Step 2: Update root layout**

```typescript
// apps/mobile-patient/src/app/_layout.tsx
import '../global.css';
import { Slot, useRouter, usePathname } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { QueryProvider } from '../components/providers/QueryProvider';
import { useAuthStore } from '../stores/authStore';
import { ActivityIndicator, View } from 'react-native';

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, initializeAuth } = useAuthStore();

  useEffect(() => { initializeAuth(); }, []);

  useEffect(() => {
    if (!isLoading) {
      const publicRoutes = ['/login', '/signup'];
      if (!isAuthenticated && !publicRoutes.includes(pathname)) router.replace('/login');
      else if (isAuthenticated && publicRoutes.includes(pathname)) router.replace('/');
    }
  }, [isAuthenticated, isLoading, pathname]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <QueryProvider>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <Slot />
      </SafeAreaProvider>
    </QueryProvider>
  );
}
```

**Step 3: Commit**

```bash
git add apps/mobile-patient/src/app/_layout.tsx apps/mobile-patient/src/components/providers/QueryProvider.tsx && git commit -m "feat(mobile-patient): add providers and auth-gated layout"
```

---

## Task 5: Create Login Screen

**Files:** `apps/mobile-patient/src/app/login.tsx`

**Step 1: Create file**

```typescript
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) setError(authError.message);
      else router.replace('/');
    } catch { setError('An unexpected error occurred'); }
    finally { setIsLoading(false); }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6">
          <View className="flex-1 justify-center py-12">
            <Text className="text-3xl font-bold text-gray-900 mb-2">Welcome back</Text>
            <Text className="text-gray-600 mb-8">Sign in to your healthcare account</Text>
            {error && (
              <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                <Text className="text-red-600 text-sm">{error}</Text>
              </View>
            )}
            <View className="space-y-4">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                  placeholder="Enter your email"
                  placeholderTextColor="#9ca3af"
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
                  placeholder="Enter your password"
                  placeholderTextColor="#9ca3af"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>
              <TouchableOpacity
                className={`py-4 rounded-xl ${isLoading ? 'bg-primary-400' : 'bg-primary-600'}`}
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text className="text-white font-semibold text-center">{isLoading ? 'Signing in...' : 'Sign In'}</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row justify-center mt-8">
              <Text className="text-gray-600">Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/signup')}>
                <Text className="text-primary-600 font-semibold">Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/app/login.tsx && git commit -m "feat(mobile-patient): create login screen"
```

---

## Task 6: Create Signup Screen

**Files:** `apps/mobile-patient/src/app/signup.tsx`

**Step 1: Create file**

```typescript
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignupScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async () => {
    if (!email || !password || !fullName) { setError('Please fill in all fields'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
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
            <View className="space-y-4">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Full Name</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                  placeholder="Enter your full name"
                  placeholderTextColor="#9ca3af"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                  placeholder="Enter your email"
                  placeholderTextColor="#9ca3af"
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
                  placeholderTextColor="#9ca3af"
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
                  placeholderTextColor="#9ca3af"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
              </View>
              <TouchableOpacity
                className={`py-4 rounded-xl ${isLoading ? 'bg-primary-400' : 'bg-primary-600'}`}
                onPress={handleSignup}
                disabled={isLoading}
              >
                <Text className="text-white font-semibold text-center">{isLoading ? 'Creating account...' : 'Create Account'}</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row justify-center mt-8">
              <Text className="text-gray-600">Already have an account? </Text>
              <TouchableOpacity onPress={() => router.replace('/login')}>
                <Text className="text-primary-600 font-semibold">Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/app/signup.tsx && git commit -m "feat(mobile-patient): create signup screen"
```

---

## Task 7: Create Tab Navigator

**Files:** `apps/mobile-patient/src/app/(tabs)/_layout.tsx`

**Step 1: Create file**

```typescript
import { Tabs } from 'expo-router';
import { Home, Calendar, FileText, MessageCircle, User } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#2563eb',
      tabBarInactiveTintColor: '#6b7280',
      tabBarStyle: { backgroundColor: '#ffffff', borderTopWidth: 1, borderTopColor: '#e5e7eb', paddingTop: 8, paddingBottom: 8, height: 60 },
      tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }} />
      <Tabs.Screen name="appointments" options={{ title: 'Appointments', tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} /> }} />
      <Tabs.Screen name="records" options={{ title: 'Records', tabBarIcon: ({ color, size }) => <FileText color={color} size={size} /> }} />
      <Tabs.Screen name="messages" options={{ title: 'Messages', tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }} />
    </Tabs>
  );
}
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/app/\(tabs\)/_layout.tsx && git commit -m "feat(mobile-patient): create tab navigator"
```

---

## Task 8: Create Home Dashboard

**Files:** `apps/mobile-patient/src/app/(tabs)/index.tsx`

**Step 1: Create file**

```typescript
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Calendar, FileText, Pill, Stethoscope, Clock, MapPin, Lightbulb } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../stores/authStore';
import { format } from 'date-fns';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const userName = user?.user_metadata?.full_name || 'Patient';

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setTimeout(() => setRefreshing(false), 1000)} />}>
        <View className="py-6">
          <Text className="text-2xl font-bold text-gray-900">Welcome back,</Text>
          <Text className="text-xl text-gray-600">{userName}</Text>
        </View>

        {/* Quick Actions */}
        <View className="flex-row gap-3 mb-4">
          <TouchableOpacity className="flex-1 bg-primary-600 rounded-2xl p-4" onPress={() => router.push('/booking')}>
            <Calendar color="white" size={24} />
            <Text className="text-white font-semibold text-base mt-3">Book</Text>
            <Text className="text-primary-100 text-sm">Appointment</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 bg-gray-100 rounded-2xl p-4" onPress={() => router.push('/records')}>
            <FileText color="#374151" size={24} />
            <Text className="text-gray-900 font-semibold text-base mt-3">View</Text>
            <Text className="text-gray-500 text-sm">Records</Text>
          </TouchableOpacity>
        </View>

        {/* Upcoming Appointment */}
        <View className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
          <Text className="text-base font-semibold text-gray-900 mb-3">Upcoming Appointment</Text>
          <View className="flex-row items-start gap-3">
            <View className="w-12 h-12 rounded-full bg-primary-100 items-center justify-center">
              <Calendar color="#2563eb" size={24} />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-gray-900">Dr. Sarah Johnson</Text>
              <Text className="text-gray-600">General Medicine</Text>
              <View className="flex-row items-center mt-2 gap-4">
                <View className="flex-row items-center gap-1">
                  <Clock color="#6b7280" size={14} />
                  <Text className="text-gray-500 text-sm">2:30 PM</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <MapPin color="#6b7280" size={14} />
                  <Text className="text-gray-500 text-sm">Room 204</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View className="flex-row gap-3 mb-4">
          <View className="flex-1 bg-white rounded-2xl border border-gray-100 p-4">
            <View className="flex-row items-center gap-2">
              <Stethoscope color="#2563eb" size={20} />
              <Text className="text-2xl font-bold text-gray-900">3</Text>
            </View>
            <Text className="text-gray-500 text-sm mt-1">Visits this month</Text>
          </View>
          <View className="flex-1 bg-white rounded-2xl border border-gray-100 p-4">
            <View className="flex-row items-center gap-2">
              <Pill color="#16a34a" size={20} />
              <Text className="text-2xl font-bold text-gray-900">5</Text>
            </View>
            <Text className="text-gray-500 text-sm mt-1">Active prescriptions</Text>
          </View>
        </View>

        {/* Health Tip */}
        <View className="bg-primary-50 rounded-2xl p-4 mb-6">
          <View className="flex-row items-start gap-3">
            <View className="w-10 h-10 rounded-full bg-primary-100 items-center justify-center">
              <Lightbulb color="#2563eb" size={20} />
            </View>
            <View className="flex-1">
              <Text className="text-primary-800 font-semibold">Stay Hydrated</Text>
              <Text className="text-primary-700 text-sm mt-1">Drink at least 8 glasses of water daily to maintain optimal health.</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/app/\(tabs\)/index.tsx && git commit -m "feat(mobile-patient): create home dashboard"
```

---

## Task 9: Create Appointments Screen

**Files:** `apps/mobile-patient/src/app/(tabs)/appointments.tsx`

**Step 1: Create file**

```typescript
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Plus, Calendar, Clock, ChevronRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';

const mockAppointments = [
  { id: '1', providerName: 'Dr. Sarah Johnson', specialty: 'General Medicine', scheduledAt: new Date(Date.now() + 86400000).toISOString(), status: 'confirmed' as const },
  { id: '2', providerName: 'Dr. Michael Chen', specialty: 'Cardiology', scheduledAt: new Date(Date.now() + 86400000 * 3).toISOString(), status: 'scheduled' as const },
  { id: '3', providerName: 'Dr. Emily Davis', specialty: 'Dermatology', scheduledAt: new Date(Date.now() - 86400000).toISOString(), status: 'completed' as const },
];

const statusColors: Record<string, string> = {
  scheduled: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function AppointmentsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setTimeout(() => setRefreshing(false), 1000)} />}>
        <View className="py-6 flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-900">Appointments</Text>
          <TouchableOpacity className="bg-primary-600 rounded-full p-2" onPress={() => router.push('/booking')}>
            <Plus color="white" size={24} />
          </TouchableOpacity>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Upcoming</Text>
          {mockAppointments.filter(a => a.status !== 'completed').map(appointment => (
            <TouchableOpacity key={appointment.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center">
              <View className="flex-1">
                <View className="flex-row items-center gap-2 mb-1">
                  <Text className="text-base font-semibold text-gray-900">{appointment.providerName}</Text>
                  <View className={`px-2 py-0.5 rounded-full ${statusColors[appointment.status]}`}>
                    <Text className="text-xs font-medium capitalize">{appointment.status}</Text>
                  </View>
                </View>
                <Text className="text-gray-600 text-sm mb-2">{appointment.specialty}</Text>
                <View className="flex-row items-center gap-4">
                  <View className="flex-row items-center gap-1">
                    <Calendar color="#6b7280" size={14} />
                    <Text className="text-gray-500 text-sm">{format(new Date(appointment.scheduledAt), 'EEE, MMM d')}</Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Clock color="#6b7280" size={14} />
                    <Text className="text-gray-500 text-sm">{format(new Date(appointment.scheduledAt), 'h:mm a')}</Text>
                  </View>
                </View>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          ))}
        </View>

        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Past</Text>
          {mockAppointments.filter(a => a.status === 'completed').map(appointment => (
            <TouchableOpacity key={appointment.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center">
              <View className="flex-1">
                <Text className="text-base font-semibold text-gray-900">{appointment.providerName}</Text>
                <Text className="text-gray-600 text-sm">{appointment.specialty}</Text>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/app/\(tabs\)/appointments.tsx && git commit -m "feat(mobile-patient): create appointments screen"
```

---

## Task 10: Create Records Screen

**Files:** `apps/mobile-patient/src/app/(tabs)/records.tsx`

**Step 1: Create file**

```typescript
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Plus, ChevronRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';

const mockDocuments = [
  { id: '1', title: 'Blood Test Results', category: 'Lab Results', uploadedAt: new Date(Date.now() - 86400000 * 7).toISOString() },
  { id: '2', title: 'Prescription - Amoxicillin', category: 'Prescription', uploadedAt: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: '3', title: 'Chest X-Ray', category: 'Imaging', uploadedAt: new Date(Date.now() - 86400000 * 14).toISOString() },
];

const categoryIcons: Record<string, string> = { 'Lab Results': '🧪', 'Prescription': '💊', 'Imaging': '📷', 'Report': '📋' };

export default function RecordsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setTimeout(() => setRefreshing(false), 1000)} />}>
        <View className="py-6 flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-900">Medical Records</Text>
          <TouchableOpacity className="bg-primary-600 rounded-full p-2" onPress={() => router.push('/records/upload')}>
            <Plus color="white" size={24} />
          </TouchableOpacity>
        </View>

        <View className="flex-row gap-2 mb-4">
          {['All', 'Lab Results', 'Prescriptions', 'Imaging'].map((cat, i) => (
            <TouchableOpacity key={cat} className={`px-4 py-2 rounded-full ${i === 0 ? 'bg-primary-600' : 'bg-white border border-gray-200'}`}>
              <Text className={`font-medium ${i === 0 ? 'text-white' : 'text-gray-700'}`}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View className="mb-6">
          {mockDocuments.map(doc => (
            <TouchableOpacity key={doc.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center">
              <View className="w-12 h-12 rounded-xl bg-gray-100 items-center justify-center mr-3">
                <Text className="text-xl">{categoryIcons[doc.category] || '📄'}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-gray-900">{doc.title}</Text>
                <View className="flex-row items-center gap-2 mt-1">
                  <Text className="text-gray-500 text-sm">{doc.category}</Text>
                  <Text className="text-gray-300">•</Text>
                  <Text className="text-gray-500 text-sm">{format(new Date(doc.uploadedAt), 'MMM d, yyyy')}</Text>
                </View>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/app/\(tabs\)/records.tsx && git commit -m "feat(mobile-patient): create records screen"
```

---

## Task 11: Create Messages Screen

**Files:** `apps/mobile-patient/src/app/(tabs)/messages.tsx`

**Step 1: Create file**

```typescript
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { useState } from 'react';
import { Bell } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const mockNotifications = [
  { id: '1', title: 'Appointment Reminder', message: 'Your appointment with Dr. Sarah Johnson is tomorrow at 2:30 PM.', createdAt: new Date(Date.now() - 3600000).toISOString(), read: false },
  { id: '2', title: 'Lab Results Available', message: 'Your recent blood test results are now available to view.', createdAt: new Date(Date.now() - 86400000).toISOString(), read: true },
  { id: '3', title: 'Prescription Refill Ready', message: 'Your prescription refill for Amoxicillin is ready for pickup.', createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), read: true },
];

export default function MessagesScreen() {
  const [refreshing, setRefreshing] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setTimeout(() => setRefreshing(false), 1000)} />}>
        <View className="py-6">
          <Text className="text-2xl font-bold text-gray-900">Notifications</Text>
          <Text className="text-gray-600 mt-1">Stay updated on your healthcare</Text>
        </View>

        <View className="mb-6">
          {mockNotifications.map(notification => (
            <View key={notification.id}
              className={`bg-white rounded-xl border border-gray-100 p-4 mb-3 ${!notification.read ? 'border-l-4 border-l-primary-600' : ''}`}>
              <View className="flex-row items-start gap-3">
                <View className={`w-10 h-10 rounded-full items-center justify-center ${!notification.read ? 'bg-primary-100' : 'bg-gray-100'}`}>
                  <Bell color={!notification.read ? '#2563eb' : '#6b7280'} size={20} />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-gray-900">{notification.title}</Text>
                  <Text className="text-gray-600 text-sm mt-1">{notification.message}</Text>
                  <Text className="text-gray-400 text-xs mt-2">{new Date(notification.createdAt).toLocaleDateString()}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/app/\(tabs\)/messages.tsx && git commit -m "feat(mobile-patient): create messages screen"
```

---

## Task 12: Create Profile Screen

**Files:** `apps/mobile-patient/src/app/(tabs)/profile.tsx`

**Step 1: Create file**

```typescript
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { User, Bell, Shield, HelpCircle, LogOut, ChevronRight, Fingerprint } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../stores/authStore';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const userName = user?.user_metadata?.full_name || 'Patient';
  const userEmail = user?.email || '';

  const handleSignOut = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  const SettingItem = ({ icon, title, subtitle, onPress }: { icon: React.ReactNode; title: string; subtitle?: string; onPress?: () => void }) => (
    <TouchableOpacity className="flex-row items-center py-4 border-b border-gray-100" onPress={onPress}>
      <View className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mr-3">{icon}</View>
      <View className="flex-1">
        <Text className="text-base font-medium text-gray-900">{title}</Text>
        {subtitle && <Text className="text-gray-500 text-sm">{subtitle}</Text>}
      </View>
      <ChevronRight color="#9ca3af" size={20} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        <View className="py-6">
          <Text className="text-2xl font-bold text-gray-900">Profile</Text>
        </View>

        {/* Profile Card */}
        <View className="bg-white rounded-2xl border border-gray-100 p-4 mb-6">
          <View className="flex-row items-center">
            <View className="w-16 h-16 rounded-full bg-primary-100 items-center justify-center">
              <User color="#2563eb" size={32} />
            </View>
            <View className="ml-4">
              <Text className="text-xl font-semibold text-gray-900">{userName}</Text>
              <Text className="text-gray-500">{userEmail}</Text>
            </View>
          </View>
        </View>

        {/* Settings */}
        <View className="bg-white rounded-2xl border border-gray-100 px-4 mb-6">
          <SettingItem icon={<Bell color="#6b7280" size={20} />} title="Notifications" subtitle="Manage notification preferences" />
          <SettingItem icon={<Fingerprint color="#6b7280" size={20} />} title="Biometric Login" subtitle="Use Face ID or fingerprint" />
          <SettingItem icon={<Shield color="#6b7280" size={20} />} title="Privacy & Security" />
          <SettingItem icon={<HelpCircle color="#6b7280" size={20} />} title="Help & Support" />
        </View>

        {/* Sign Out */}
        <TouchableOpacity className="bg-white rounded-2xl border border-gray-100 p-4 flex-row items-center justify-center" onPress={handleSignOut}>
          <LogOut color="#dc2626" size={20} />
          <Text className="text-red-600 font-semibold ml-2">Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/app/\(tabs\)/profile.tsx && git commit -m "feat(mobile-patient): create profile screen"
```

---

## Task 13: Update Root Layout for Tabs

**Files:** `apps/mobile-patient/src/app/_layout.tsx`

**Step 1: Update to exclude tabs from auth flow**

Add to the existing `_layout.tsx`:

```typescript
// Update the publicRoutes array to include tab routes for proper auth handling
const publicRoutes = ['/login', '/signup'];
const tabRoutes = ['/', '/appointments', '/records', '/messages', '/profile'];
```

**Step 2: Commit**

```bash
git add apps/mobile-patient/src/app/_layout.tsx && git commit -m "fix(mobile-patient): update auth routing for tabs"
```

---

## Task 14: Final Verification

**Step 1: Type check**

Run: `cd apps/mobile-patient && bun run typecheck`
Expected: No errors

**Step 2: Start the app**

Run: `cd apps/mobile-patient && bun run start`
Expected: Expo dev server starts

**Step 3: Final commit**

```bash
git add . && git commit -m "feat: complete phase 18 - patient mobile app"
```

---

## Success Criteria

| Criteria | Verification |
|----------|-------------|
| Tab navigation works | All 5 tabs navigate correctly |
| Auth flow works | Login → redirect to home, Logout → redirect to login |
| Home dashboard renders | Cards display with mock data |
| Appointments screen | List shows upcoming and past |
| Records screen | Documents list displays |
| Messages screen | Notifications display |
| Profile screen | Settings and sign out work |