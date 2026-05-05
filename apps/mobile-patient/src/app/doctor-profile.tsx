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
import { CaretLeft, ChatCircle, Star, User } from 'phosphor-react-native';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { Stat } from '../components/ui/Stat';
import { colors } from '../constants/colors';

const TABS = ['About', 'Reviews', 'Availability'] as const;

const DOCTOR = {
  id: '1',
  name: 'Dr. Adam Max',
  specialty: 'Psychologist',
  rating: 4.5,
  reviews: 120,
  experience: '12 years',
  patients: '3700+',
  operations: '82',
  image: 'https://i.pravatar.cc/150?u=adam',
  bio: 'Dr. Adam Max is a licensed psychologist with a passion for helping individuals unlock their full potential and lead healthier, more fulfilling lives. With a warm and empathetic approach, he creates a safe space for patients to explore their thoughts and feelings.',
};

const REVIEWS = [
  {
    id: '1',
    author: 'Sarah M.',
    rating: 5,
    text: 'Dr. Max was incredibly understanding and helped me work through my anxiety. Highly recommended!',
    date: '2 weeks ago',
  },
  {
    id: '2',
    author: 'James K.',
    rating: 4,
    text: 'Great session. Very professional and knowledgeable. The office environment is calming.',
    date: '1 month ago',
  },
];

const AVAILABILITY = [
  { day: 'Mon', times: ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'] },
  { day: 'Tue', times: ['10:00 AM', '01:00 PM', '03:00 PM'] },
  { day: 'Wed', times: ['09:00 AM', '12:00 PM', '04:00 PM'] },
  { day: 'Thu', times: ['11:00 AM', '02:00 PM', '05:00 PM'] },
  { day: 'Fri', times: ['09:00 AM', '01:00 PM'] },
];

export default function DoctorProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>('About');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {/* Header */}
      <View className="px-screen-padding pt-4 pb-2 flex-row items-center gap-3">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <CaretLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text className="text-headline-md text-text dark:text-dark-text font-inter flex-1">
          Doctor's Profile
        </Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-screen-padding">
          {/* Profile Hero */}
          <View className="flex-row items-start gap-4 mb-4">
            <Image
              source={{ uri: DOCTOR.image }}
              className="w-24 h-24 rounded-xl"
              resizeMode="cover"
            />
            <View className="flex-1">
              <Text className="text-headline-md text-text dark:text-dark-text font-inter">
                {DOCTOR.name}
              </Text>
              <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter">
                {DOCTOR.specialty}
              </Text>
              <View className="flex-row items-center gap-1 mt-1">
                <Star size={14} color={colors.accent} weight="fill" />
                <Text className="text-micro text-text dark:text-dark-text font-inter">
                  {DOCTOR.rating}
                </Text>
                <Text className="text-micro text-text-muted dark:text-dark-text-muted font-inter">
                  ({DOCTOR.reviews} reviews)
                </Text>
              </View>
            </View>
          </View>

          {/* Message Button */}
          <TouchableOpacity className="self-start flex-row items-center gap-2 px-4 py-2 border border-border dark:border-border-dark rounded-pill mb-5">
            <ChatCircle size={16} color={colors.icon} />
            <Text className="text-label-sm text-text dark:text-dark-text font-inter">Message</Text>
          </TouchableOpacity>

          {/* Stats */}
          <View className="flex-row gap-3 mb-5">
            <Stat label="Experience" value={DOCTOR.experience} />
            <Stat label="Patients" value={DOCTOR.patients} />
            <Stat label="Operations" value={DOCTOR.operations} />
          </View>

          {/* Tabs */}
          <View className="flex-row gap-2 mb-4">
            {TABS.map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                className={cn(
                  'flex-1 py-2.5 items-center rounded-md',
                  activeTab === tab
                    ? 'bg-surface dark:bg-surface-dark border border-border dark:border-border-dark'
                    : 'bg-transparent'
                )}
              >
                <Text
                  className={cn(
                    'text-label-sm font-inter',
                    activeTab === tab
                      ? 'text-text dark:text-dark-text'
                      : 'text-text-muted dark:text-dark-text-muted'
                  )}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab Content */}
          <View className="mb-4">
            {activeTab === 'About' && (
              <Card variant="default">
                <Text className="text-title-md text-text dark:text-dark-text font-inter mb-2">
                  About the doctor
                </Text>
                <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter leading-6">
                  {DOCTOR.bio}
                </Text>
                <TouchableOpacity className="mt-2">
                  <Text className="text-label-sm text-primary dark:text-primary-dark font-inter">Read more</Text>
                </TouchableOpacity>
              </Card>
            )}

            {activeTab === 'Reviews' && (
              <View className="gap-3">
                <Card variant="default" className="items-center">
                  <Text className="text-display text-text dark:text-dark-text font-inter">
                    {DOCTOR.rating}
                  </Text>
                  <View className="flex-row gap-1 my-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={18}
                        color={s <= Math.round(DOCTOR.rating) ? colors.accent : colors.borderStrong}
                        weight="fill"
                      />
                    ))}
                  </View>
                  <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter">
                    {DOCTOR.reviews}+ Verified Ratings
                  </Text>
                </Card>

                {REVIEWS.map((review) => (
                  <Card key={review.id} variant="default">
                    <View className="flex-row items-center gap-2 mb-2">
                      <View className="w-8 h-8 rounded-full bg-surface-muted dark:bg-surface-dark-muted items-center justify-center">
                        <User size={16} color={colors.icon} />
                      </View>
                      <Text className="text-label-sm text-text dark:text-dark-text font-inter">
                        {review.author}
                      </Text>
                    </View>
                    <View className="flex-row gap-0.5 mb-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          color={s <= review.rating ? colors.accent : colors.borderStrong}
                          weight="fill"
                        />
                      ))}
                    </View>
                    <Text className="text-body-md text-text dark:text-dark-text font-inter mb-1">
                      {review.text}
                    </Text>
                    <Text className="text-micro text-text-muted dark:text-dark-text-muted font-inter">
                      {review.date}
                    </Text>
                  </Card>
                ))}
              </View>
            )}

            {activeTab === 'Availability' && (
              <View className="gap-3">
                {AVAILABILITY.map((day) => (
                  <Card key={day.day} variant="default">
                    <Text className="text-label-md text-text dark:text-dark-text font-inter mb-3">
                      {day.day}
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                      {day.times.map((time) => (
                        <Chip
                          key={time}
                          selected={selectedTime === `${day.day}-${time}`}
                          onPress={() => setSelectedTime(`${day.day}-${time}`)}
                          size="md"
                        >
                          {time}
                        </Chip>
                      ))}
                    </View>
                  </Card>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Book Now */}
      <View className="px-screen-padding py-4 bg-surface dark:bg-surface-dark border-t border-border dark:border-border-dark">
        <Button
          variant="primary"
          onPress={() => router.push('/booking')}
        >
          Book Now
        </Button>
      </View>
    </SafeAreaView>
  );
}

function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
