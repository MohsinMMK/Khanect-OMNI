import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { CaretLeft, ChatCircle, Star, User } from 'phosphor-react-native';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { Stat } from '../components/ui/Stat';
import { Avatar } from '../components/ui/Avatar';
import { AnimatedPressable } from '../components/animations/AnimatedPressable';
import { FadeIn, StaggerContainer, ParallaxScrollView } from '../components/animations';
import { useHaptics } from '../hooks/useHaptics';
import { useToast } from '../components/feedback/Toast';
import { BookingConfirmationSheet } from '../components/ui/BookingConfirmationSheet';
import { colors } from '../constants/colors';
import { cn } from '../lib/utils';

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
  const haptics = useHaptics();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>('About');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [showBookingSheet, setShowBookingSheet] = useState(false);

  const handleTabChange = (tab: typeof TABS[number]) => {
    haptics.light();
    setActiveTab(tab);
  };

  const handleBook = () => {
    haptics.medium();
    if (!selectedTime) {
      showToast('Please select a time slot first', 'warning');
      return;
    }
    setShowBookingSheet(true);
  };

  const handleConfirmBooking = () => {
    showToast('Booking confirmed!', 'success');
    router.push('/booking');
  };

  const parallaxHeader = (
    <View className="relative w-full h-full"
    >
      <Image
        source={{ uri: DOCTOR.image }}
        className="absolute inset-0 w-full h-full"
        resizeMode="cover"
      />
      <View className="absolute inset-0 bg-gradient-to-b from-transparent via-background/60 to-background dark:from-transparent dark:via-background-dark/60 dark:to-background-dark" />
      <View className="absolute bottom-6 left-5 right-5"
      >
        <Text className="text-headline-lg text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>
          {DOCTOR.name}
        </Text>
        <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>
          {DOCTOR.specialty}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark" edges={['top']}
    >
      {/* Floating back button */}
      <View className="absolute top-4 left-4 z-20"
      >
        <AnimatedPressable
          onPress={() => router.back()}
          scale={0.9}
          className="w-10 h-10 bg-surface/80 dark:bg-surface-dark/80 backdrop-blur-md rounded-full items-center justify-center"
        >
          <CaretLeft size={20} color={colors.text} />
        </AnimatedPressable>
      </View>

      <ParallaxScrollView
        parallaxHeaderHeight={260}
        parallaxHeader={parallaxHeader}
      >
        <View className="px-screen-padding pt-4 pb-8"
        >
          {/* Profile Info Row */}
          <FadeIn delay={0}>
            <View className="flex-row items-center gap-4 mb-4"
            >
              <Avatar source={DOCTOR.image} size={72} borderRadius={16} />
              <View className="flex-1"
              >
                <Text className="text-headline-md text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>
                  {DOCTOR.name}
                </Text>
                <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>
                  {DOCTOR.specialty}
                </Text>
                <View className="flex-row items-center gap-1 mt-1"
                >
                  <Star size={14} color={colors.accent} weight="fill" />
                  <Text className="text-micro text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.3}>
                    {DOCTOR.rating}
                  </Text>
                  <Text className="text-micro text-text-muted dark:text-dark-text-muted font-inter">
                    ({DOCTOR.reviews} reviews)
                  </Text>
                </View>
              </View>
            </View>
          </FadeIn>

          {/* Message Button */}
          <FadeIn delay={80}>
            <AnimatedPressable
              scale={0.95}
              hapticStyle="light"
              className="self-start flex-row items-center gap-2 px-4 py-2 border border-border dark:border-border-dark rounded-pill mb-5"
            >
              <ChatCircle size={16} color={colors.icon} />
              <Text className="text-label-sm text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>Message</Text>
            </AnimatedPressable>
          </FadeIn>

          {/* Stats */}
          <FadeIn delay={120}>
            <View className="flex-row gap-3 mb-5">
              <Stat label="Experience" value={DOCTOR.experience} />
              <Stat label="Patients" value={DOCTOR.patients} />
              <Stat label="Operations" value={DOCTOR.operations} />
            </View>
          </FadeIn>

          {/* Tabs */}
          <FadeIn delay={160}>
            <View className="flex-row gap-2 mb-4">
              {TABS.map((tab) => (
                <AnimatedPressable
                  key={tab}
                  onPress={() => handleTabChange(tab)}
                  scale={0.95}
                  hapticStyle="light"
                  className={cn(
                    'flex-1 py-2.5 items-center rounded-md',
                    activeTab === tab
                      ? 'bg-surface dark:bg-surface-dark border border-border dark:border-border-dark'
                      : 'bg-transparent'
                  )}
                  accessibilityRole="tab"
                  accessibilityLabel={tab}
                  accessibilityState={{ selected: activeTab === tab }}
                >
                  <Text
                    className={cn(
                      'text-label-sm font-inter',
                      activeTab === tab
                        ? 'text-text dark:text-dark-text'
                        : 'text-text-muted dark:text-dark-text-muted'
                    )}
                    maxFontSizeMultiplier={1.2}
                  >
                    {tab}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>
          </FadeIn>

          {/* Tab Content */}
          <View className="mb-4">
            {activeTab === 'About' && (
              <FadeIn delay={0}>
                <Card variant="default"
                >
                  <Text className="text-title-md text-text dark:text-dark-text font-inter mb-2" maxFontSizeMultiplier={1.2}>
                    About the doctor
                  </Text>
                  <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter leading-6" maxFontSizeMultiplier={1.3}>
                    {DOCTOR.bio}
                  </Text>
                  <TouchableOpacity className="mt-2"
                  >
                    <Text className="text-label-sm text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>Read more</Text>
                  </TouchableOpacity>
                </Card>
              </FadeIn>
            )}

            {activeTab === 'Reviews' && (
              <StaggerContainer staggerDelay={80}>
                <Card variant="default" className="items-center"
                >
                  <Text className="text-display text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.1}>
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
                  <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>
                    {DOCTOR.reviews}+ Verified Ratings
                  </Text>
                </Card>

                {REVIEWS.map((review) => (
                  <Card key={review.id} variant="default"
                  >
                    <View className="flex-row items-center gap-2 mb-2"
                    >
                      <View className="w-8 h-8 rounded-full bg-surface-muted dark:bg-surface-dark-muted items-center justify-center"
                      >
                        <User size={16} color={colors.icon} />
                      </View>
                      <Text className="text-label-sm text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>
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
                    <Text className="text-body-md text-text dark:text-dark-text font-inter mb-1" maxFontSizeMultiplier={1.3}>
                      {review.text}
                    </Text>
                    <Text className="text-micro text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>
                      {review.date}
                    </Text>
                  </Card>
                ))}
              </StaggerContainer>
            )}

            {activeTab === 'Availability' && (
              <StaggerContainer staggerDelay={60}>
                {AVAILABILITY.map((day) => (
                  <Card key={day.day} variant="default"
                  >
                    <Text className="text-label-md text-text dark:text-dark-text font-inter mb-3" maxFontSizeMultiplier={1.2}>
                      {day.day}
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                      {day.times.map((time) => (
                        <Chip
                          key={time}
                          selected={selectedTime === `${day.day}-${time}`}
                          onPress={() => {
                            haptics.light();
                            setSelectedTime(`${day.day}-${time}`);
                            showToast(`${day.day} at ${time} selected`, 'info');
                          }}
                          size="md"
                        >
                          {time}
                        </Chip>
                      ))}
                    </View>
                  </Card>
                ))}
              </StaggerContainer>
            )}
          </View>
        </View>
      </ParallaxScrollView>

      {/* Bottom Book Now */}
      <View className="absolute bottom-0 left-0 right-0 px-screen-padding py-4 bg-surface dark:bg-surface-dark border-t border-border dark:border-border-dark"
      >
        <Button variant="primary" onPress={handleBook}>
          Book Now
        </Button>
      </View>

      {/* Booking Confirmation Bottom Sheet */}
      {showBookingSheet && (
        <BookingConfirmationSheet
          doctorName={DOCTOR.name}
          date={selectedTime?.split('-')[0] ?? 'Mon'}
          time={selectedTime?.split('-')[1] ?? '09:00 AM'}
          onConfirm={handleConfirmBooking}
          onDismiss={() => setShowBookingSheet(false)}
        />
      )}
    </SafeAreaView>
  );
}
