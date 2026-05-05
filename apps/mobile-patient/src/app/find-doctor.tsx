import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import {
  CaretLeft,
  MagnifyingGlass,
  SlidersHorizontal,
  Star,
  Users,
} from 'phosphor-react-native';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { Input } from '../components/ui/Input';
import { colors } from '../constants/colors';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DOCTORS = [
  {
    id: '1',
    name: 'Dr. Adam Max',
    specialty: 'Psychologist',
    rating: 4.5,
    reviews: 120,
    slots: 4,
    image: 'https://i.pravatar.cc/150?u=adam',
  },
  {
    id: '2',
    name: 'Dr. Jane Cooper',
    specialty: 'Cardiologist',
    rating: 4.8,
    reviews: 89,
    slots: 2,
    image: 'https://i.pravatar.cc/150?u=jane',
  },
  {
    id: '3',
    name: 'Dr. Robert Chen',
    specialty: 'Neurologist',
    rating: 4.2,
    reviews: 56,
    slots: 7,
    image: 'https://i.pravatar.cc/150?u=robert',
  },
  {
    id: '4',
    name: 'Dr. Emily Davis',
    specialty: 'Dermatologist',
    rating: 4.9,
    reviews: 210,
    slots: 1,
    image: 'https://i.pravatar.cc/150?u=emily',
  },
];

export default function FindDoctorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);

  const filtered = DOCTORS.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.specialty.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <View className="px-screen-padding pt-4 pb-2 flex-row items-center gap-3">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <CaretLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text className="text-headline-md text-text dark:text-dark-text font-inter flex-1">
          Find Doctor
        </Text>
      </View>

      {/* Search bar */}
      <View className="px-screen-padding mb-3 flex-row items-center gap-3">
        <View className="flex-1">
          <Input
            icon={<MagnifyingGlass size={20} color={colors.iconMuted} />}
            placeholder="Search doctor or specialty"
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity className="w-11 h-11 bg-surface dark:bg-surface-dark rounded-md border border-border dark:border-border-dark items-center justify-center">
          <SlidersHorizontal size={20} color={colors.icon} />
        </TouchableOpacity>
      </View>

      <Text className="px-screen-padding text-body-sm text-text-muted dark:text-dark-text-muted font-inter mb-3">
        {filtered.length} Doctors found
      </Text>

      <ScrollView className="flex-1 px-screen-padding" showsVerticalScrollIndicator={false}>
        <View className="gap-3 pb-8">
          {filtered.map((doctor) => {
            const isSelected = selectedDoctor === doctor.id;
            return (
              <TouchableOpacity
                key={doctor.id}
                activeOpacity={0.9}
                onPress={() => setSelectedDoctor(doctor.id)}
              >
                <Card
                  variant={isSelected ? 'selected' : 'default'}
                  className="flex-row items-start gap-3"
                >
                  <Image
                    source={{ uri: doctor.image }}
                    className="w-14 h-14 rounded-lg"
                    resizeMode="cover"
                  />
                  <View className="flex-1">
                    <Text
                      className={cn(
                        'text-title-md font-inter',
                        isSelected
                          ? 'text-primary-foreground dark:text-primary-dark-foreground'
                          : 'text-text dark:text-dark-text'
                      )}
                    >
                      {doctor.name}
                    </Text>
                    <Text
                      className={cn(
                        'text-body-sm font-inter',
                        isSelected
                          ? 'text-primary-foreground/70 dark:text-primary-dark-foreground/70'
                          : 'text-text-muted dark:text-dark-text-muted'
                      )}
                    >
                      {doctor.specialty}
                    </Text>

                    {/* Rating */}
                    <View className="flex-row items-center gap-1 mt-1">
                      <Star
                        size={14}
                        color={isSelected ? colors.accent : colors.accent}
                        weight="fill"
                      />
                      <Text
                        className={cn(
                          'text-micro font-inter',
                          isSelected
                            ? 'text-primary-foreground dark:text-primary-dark-foreground'
                            : 'text-text dark:text-dark-text'
                        )}
                      >
                        {doctor.rating}
                      </Text>
                      <Text
                        className={cn(
                          'text-micro font-inter',
                          isSelected
                            ? 'text-primary-foreground/60'
                            : 'text-text-muted dark:text-dark-text-muted'
                        )}
                      >
                        ({doctor.reviews} reviews)
                      </Text>
                    </View>

                    {/* Slots */}
                    <View className="flex-row items-center gap-1 mt-1">
                      <Users size={12} color={isSelected ? '#A7F3D0' : colors.success} />
                      <Text
                        className={cn(
                          'text-micro font-inter',
                          isSelected ? 'text-green-300' : 'text-success'
                        )}
                      >
                        {doctor.slots} Slots Available
                      </Text>
                    </View>

                    {/* Day chips */}
                    <View className="flex-row gap-2 mt-3">
                      {DAYS.map((day) => (
                        <Chip
                          key={day}
                          selected={false}
                          size="sm"
                          className={isSelected ? 'bg-white/20' : ''}
                        >
                          {day}
                        </Chip>
                      ))}
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      {selectedDoctor && (
        <View className="px-screen-padding py-4 bg-surface dark:bg-surface-dark border-t border-border dark:border-border-dark">
          <Button
            variant="primary"
            onPress={() =>
              router.push({
                pathname: '/doctor-profile',
                params: { id: selectedDoctor },
              })
            }
          >
            View Profile
          </Button>
        </View>
      )}
    </SafeAreaView>
  );
}

function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
