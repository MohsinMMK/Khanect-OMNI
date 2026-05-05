import { useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, ScrollView } from 'react-native';
import {
  Brain,
  Calendar,
  Ear,
  Eye,
  Heart,
  MagnifyingGlass,
  MapPin,
  Tooth,
  Wind,
} from 'phosphor-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { SpecialtyTile } from '../components/ui/SpecialtyTile';
import { FadeIn, StaggerContainer } from '../components/animations';
import { colors } from '../constants/colors';
import { useToast } from '../components/feedback/Toast';

const SPECIALTIES = [
  { id: 'dental', label: 'Dental', icon: <Tooth size={24} color={colors.icon} /> },
  { id: 'cardiology', label: 'Cardiology', icon: <Heart size={24} color={colors.icon} /> },
  { id: 'lungs', label: 'Lungs', icon: <Wind size={24} color={colors.icon} /> },
  { id: 'brain', label: 'Brain', icon: <Brain size={24} color={colors.icon} /> },
  { id: 'ear', label: 'Ear', icon: <Ear size={24} color={colors.icon} /> },
  { id: 'optometry', label: 'Optometry', icon: <Eye size={24} color={colors.icon} /> },
];

export default function FindCareScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const [specialty, setSpecialty] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);

  const handleSpecialtyPress = (id: string, label: string) => {
    setSelectedSpecialty(id);
    setSpecialty(label);
    showToast(`${label} selected`, 'info');
  };

  const handleContinue = () => {
    if (!specialty) {
      showToast('Please select a specialty', 'warning');
      return;
    }
    router.push({ pathname: '/find-doctor', params: { specialty, location, date } });
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView className="flex-1 px-screen-padding" showsVerticalScrollIndicator={false}>
        <FadeIn delay={0}>
          <View className="py-6">
            <Text className="text-headline-lg text-text dark:text-dark-text font-inter mb-2">
              Find Care
            </Text>
            <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter">
              Search for the care you need
            </Text>
          </View>
        </FadeIn>

        <FadeIn delay={80}>
          <View className="gap-4 mb-6">
            <Input
              icon={<MagnifyingGlass size={20} color={colors.iconMuted} />}
              placeholder="Psychologist - Anxiety"
              value={specialty}
              onChangeText={setSpecialty}
            />
            <Input
              icon={<MapPin size={20} color={colors.iconMuted} />}
              placeholder="California"
              value={location}
              onChangeText={setLocation}
            />
            <Input
              icon={<Calendar size={20} color={colors.iconMuted} />}
              placeholder="20/09/2026"
              value={date}
              onChangeText={setDate}
            />
          </View>
        </FadeIn>

        <FadeIn delay={160}>
          <Button variant="primary" className="mb-8" onPress={handleContinue}>
            Continue
          </Button>
        </FadeIn>

        <FadeIn delay={200}>
          <Text className="text-title-md text-text dark:text-dark-text font-inter mb-4">
            Specialties
          </Text>
        </FadeIn>

        <View className="flex-row flex-wrap gap-3 mb-8">
          {SPECIALTIES.map((s, i) => (
            <FadeIn key={s.id} delay={240 + i * 50} translateY={10}>
              <View className="w-[30%]">
                <SpecialtyTile
                  icon={s.icon}
                  label={s.label}
                  selected={selectedSpecialty === s.id}
                  onPress={() => handleSpecialtyPress(s.id, s.label)}
                />
              </View>
            </FadeIn>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
