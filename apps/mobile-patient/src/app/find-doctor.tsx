import { useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import {
  CaretLeft,
  MagnifyingGlass,
  SlidersHorizontal,
  Star,
  Users,
} from 'phosphor-react-native';
import { Input } from '../components/ui/Input';
import { Avatar } from '../components/ui/Avatar';
import { AnimatedPressable } from '../components/animations/AnimatedPressable';
import { FadeIn } from '../components/animations';
import { colors } from '../constants/colors';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DOCTORS = [
  { id: '1', name: 'Dr. Adam Max', specialty: 'Psychologist', rating: 4.5, reviews: 120, slots: 4, image: 'https://i.pravatar.cc/150?u=adam' },
  { id: '2', name: 'Dr. Jane Cooper', specialty: 'Cardiologist', rating: 4.8, reviews: 89, slots: 2, image: 'https://i.pravatar.cc/150?u=jane' },
  { id: '3', name: 'Dr. Robert Chen', specialty: 'Neurologist', rating: 4.2, reviews: 56, slots: 7, image: 'https://i.pravatar.cc/150?u=robert' },
  { id: '4', name: 'Dr. Emily Davis', specialty: 'Dermatologist', rating: 4.9, reviews: 210, slots: 1, image: 'https://i.pravatar.cc/150?u=emily' },
];

const raisedShadow = {
  shadowColor: '#101211',
  shadowOffset: { width: 0, height: 16 },
  shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0.14,
  shadowRadius: 26,
  elevation: 8,
};

const doctorCardStyle = {
  flexDirection: 'row' as const,
  alignItems: 'flex-start' as const,
  gap: 12,
};

const doctorTextStyle = {
  flex: 1,
  minWidth: 0,
};

export default function FindDoctorScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);

  const filtered = DOCTORS.filter((doctor) =>
    doctor.name.toLowerCase().includes(search.toLowerCase()) ||
    doctor.specialty.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        className="flex-1 px-screen-padding"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: selectedDoctor ? 120 : 32, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <FadeIn delay={0}>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <AnimatedPressable
                onPress={() => router.back()}
                scale={0.92}
                className="h-11 w-11 items-center justify-center rounded-pill bg-surface"
                style={raisedShadow}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <CaretLeft size={21} color={colors.icon} />
              </AnimatedPressable>
              <View>
                <Text className="font-inter text-micro font-semibold uppercase tracking-wide text-text-subtle" maxFontSizeMultiplier={1.1}>
                  Search care
                </Text>
                <Text className="font-inter text-title-md font-bold text-text" maxFontSizeMultiplier={1.2}>
                  Find Doctor
                </Text>
              </View>
            </View>
            <TouchableOpacity
              className="h-11 w-11 items-center justify-center rounded-pill bg-surface"
              style={raisedShadow}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel="Open filters"
            >
              <SlidersHorizontal size={20} color={colors.icon} />
            </TouchableOpacity>
          </View>
        </FadeIn>

        <FadeIn delay={50}>
          <View className="rounded-xl border border-border bg-surface p-3" style={raisedShadow}>
            <Input
              icon={<MagnifyingGlass size={20} color={colors.iconMuted} />}
              placeholder="Search doctor or specialty"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </FadeIn>

        <FadeIn delay={85}>
          <View className="flex-row items-center justify-between">
            <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.15}>
              {filtered.length} doctors found
            </Text>
            <View className="rounded-pill bg-accent-soft px-3 py-1.5">
              <Text className="font-inter text-micro font-semibold text-accent" maxFontSizeMultiplier={1.1}>
                Available today
              </Text>
            </View>
          </View>
        </FadeIn>

        <View className="gap-3">
          {filtered.map((doctor, index) => {
            const isSelected = selectedDoctor === doctor.id;
            return (
              <FadeIn key={doctor.id} delay={120 + index * 60} translateY={12}>
                <AnimatedPressable
                  scale={0.98}
                  onPress={() => setSelectedDoctor(doctor.id)}
                  className={`rounded-xl border p-4 ${isSelected ? 'border-primary bg-primary' : 'border-border bg-surface'}`}
                  style={raisedShadow}
                  accessibilityRole="button"
                  accessibilityLabel={`${doctor.name}, ${doctor.specialty}`}
                  accessibilityState={{ selected: isSelected }}
                >
                  <View style={doctorCardStyle}>
                    <Avatar source={doctor.image} size={56} borderRadius={16} />
                    <View style={doctorTextStyle}>
                      <View className="flex-row items-start justify-between gap-2">
                        <View className="flex-1">
                          <Text className={`font-inter text-title-md font-bold ${isSelected ? 'text-primary-foreground' : 'text-text'}`} maxFontSizeMultiplier={1.2}>
                            {doctor.name}
                          </Text>
                          <Text className={`mt-0.5 font-inter text-body-sm ${isSelected ? 'text-primary-foreground/70' : 'text-text-muted'}`} maxFontSizeMultiplier={1.2}>
                            {doctor.specialty}
                          </Text>
                        </View>
                        {isSelected ? (
                          <View className="rounded-pill bg-white/15 px-2.5 py-1">
                            <Text className="font-inter text-micro font-semibold text-primary-foreground">Selected</Text>
                          </View>
                        ) : null}
                      </View>

                      <View className="mt-3 flex-row items-center gap-3">
                        <View className="flex-row items-center gap-1">
                          <Star size={14} color={isSelected ? colors.primaryForeground : colors.warning} weight="fill" />
                          <Text className={`font-inter text-body-sm font-semibold ${isSelected ? 'text-primary-foreground' : 'text-text'}`} maxFontSizeMultiplier={1.15}>
                            {doctor.rating}
                          </Text>
                          <Text className={`font-inter text-body-sm ${isSelected ? 'text-primary-foreground/60' : 'text-text-muted'}`} maxFontSizeMultiplier={1.15}>
                            ({doctor.reviews})
                          </Text>
                        </View>
                        <View className="flex-row items-center gap-1">
                          <Users size={13} color={isSelected ? colors.primaryForeground : colors.accent} />
                          <Text className={`font-inter text-body-sm font-semibold ${isSelected ? 'text-primary-foreground/80' : 'text-accent'}`} maxFontSizeMultiplier={1.15}>
                            {doctor.slots} slots
                          </Text>
                        </View>
                      </View>

                      <View className="mt-3 flex-row flex-wrap gap-2">
                        {DAYS.map((day) => (
                          <View key={day} className={`rounded-pill px-3 py-1.5 ${isSelected ? 'bg-white/15' : 'bg-surface-muted'}`}>
                            <Text className={`font-inter text-micro font-semibold ${isSelected ? 'text-primary-foreground/80' : 'text-text-muted'}`} maxFontSizeMultiplier={1.1}>
                              {day}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                </AnimatedPressable>
              </FadeIn>
            );
          })}
        </View>
      </ScrollView>

      {selectedDoctor ? (
        <FadeIn delay={0}>
          <View className="border-t border-border bg-background px-screen-padding py-4">
            <TouchableOpacity
              className="h-button-height items-center justify-center rounded-pill bg-primary"
              onPress={() => router.push({ pathname: '/doctor-profile', params: { id: selectedDoctor } })}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel="View selected doctor profile"
            >
              <Text className="font-inter text-label-md font-semibold text-primary-foreground">View Profile</Text>
            </TouchableOpacity>
          </View>
        </FadeIn>
      ) : null}
    </SafeAreaView>
  );
}
