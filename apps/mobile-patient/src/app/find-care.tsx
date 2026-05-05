import { useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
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
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { SpecialtyTile } from '../components/ui/SpecialtyTile';
import { colors } from '../constants/colors';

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
  const [specialty, setSpecialty] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);

  const handleSpecialtyPress = (id: string, label: string) => {
    setSelectedSpecialty(id);
    setSpecialty(label);
  };

  const handleContinue = () => {
    router.push({
      pathname: '/find-doctor',
      params: { specialty, location, date },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView className="flex-1 px-screen-padding" showsVerticalScrollIndicator={false}>
        <View className="py-6">
          <Text className="text-headline-lg text-text dark:text-dark-text font-inter mb-2">
            Find Care
          </Text>
          <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter">
            Search for the care you need
          </Text>
        </View>

        {/* Inputs */}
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

        <Button variant="primary" className="mb-8" onPress={handleContinue}>
          Continue
        </Button>

        {/* Specialties Grid */}
        <Text className="text-title-md text-text dark:text-dark-text font-inter mb-4">
          Specialties
        </Text>
        <View className="flex-row flex-wrap gap-3 mb-8">
          {SPECIALTIES.map((s) => (
            <View key={s.id} className="w-[30%]">
              <SpecialtyTile
                icon={s.icon}
                label={s.label}
                selected={selectedSpecialty === s.id}
                onPress={() => handleSpecialtyPress(s.id, s.label)}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
