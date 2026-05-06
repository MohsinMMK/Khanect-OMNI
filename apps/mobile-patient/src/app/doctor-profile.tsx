import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CaretLeft, ChatCircle, Star, User } from 'phosphor-react-native';
import { Chip } from '../components/ui/Chip';
import { Avatar } from '../components/ui/Avatar';
import { AnimatedPressable } from '../components/animations/AnimatedPressable';
import { FadeIn, StaggerContainer } from '../components/animations';
import { useHaptics } from '../hooks/useHaptics';
import { useToast } from '../components/feedback/Toast';
import { BookingConfirmationSheet } from '../components/ui/BookingConfirmationSheet';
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

const raisedShadow = {
  shadowColor: '#101211',
  shadowOffset: { width: 0, height: 16 },
  shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0.14,
  shadowRadius: 26,
  elevation: 8,
};

const profileRowStyle = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 14,
};

const reviewHeaderStyle = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 8,
};

export default function DoctorProfileScreen() {
  const router = useRouter();
  const haptics = useHaptics();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('About');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [showBookingSheet, setShowBookingSheet] = useState(false);

  const handleTabChange = (tab: (typeof TABS)[number]) => {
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

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        className="flex-1 px-screen-padding"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 116, gap: 16 }}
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
                  Doctor profile
                </Text>
                <Text className="font-inter text-title-md font-bold text-text" maxFontSizeMultiplier={1.2}>
                  Details
                </Text>
              </View>
            </View>
            <TouchableOpacity
              className="h-11 items-center justify-center rounded-pill border border-border bg-surface px-4"
              style={raisedShadow}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel="Message doctor"
            >
              <View className="flex-row items-center gap-2">
                <ChatCircle size={16} color={colors.icon} />
                <Text className="font-inter text-label-sm font-semibold text-text">Message</Text>
              </View>
            </TouchableOpacity>
          </View>
        </FadeIn>

        <FadeIn delay={45}>
          <View className="rounded-xl border border-border bg-surface p-4" style={raisedShadow}>
            <View style={profileRowStyle}>
              <Avatar source={DOCTOR.image} size={76} borderRadius={22} />
              <View className="flex-1">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="font-inter text-headline-md font-bold text-text" maxFontSizeMultiplier={1.2}>
                      {DOCTOR.name}
                    </Text>
                    <Text className="mt-0.5 font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.2}>
                      {DOCTOR.specialty}
                    </Text>
                  </View>
                  <View className="rounded-pill bg-accent px-2.5 py-1">
                    <Text className="font-inter text-micro font-semibold text-primary-foreground">Available</Text>
                  </View>
                </View>

                <View className="mt-3 flex-row items-center gap-2">
                  <Star size={15} color={colors.warning} weight="fill" />
                  <Text className="font-inter text-body-sm font-semibold text-text" maxFontSizeMultiplier={1.15}>
                    {DOCTOR.rating}
                  </Text>
                  <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.15}>
                    ({DOCTOR.reviews} reviews)
                  </Text>
                </View>
              </View>
            </View>

            <View className="mt-4 flex-row gap-3">
              <DoctorStat label="Experience" value={DOCTOR.experience} />
              <DoctorStat label="Patients" value={DOCTOR.patients} />
              <DoctorStat label="Cases" value={DOCTOR.operations} />
            </View>
          </View>
        </FadeIn>

        <FadeIn delay={90}>
          <View className="flex-row gap-2 rounded-xl border border-border bg-surface p-2" style={raisedShadow}>
            {TABS.map((tab) => {
              const selected = activeTab === tab;
              return (
                <AnimatedPressable
                  key={tab}
                  onPress={() => handleTabChange(tab)}
                  scale={0.96}
                  hapticStyle="light"
                  className={`h-10 flex-1 items-center justify-center rounded-pill ${selected ? 'bg-primary' : 'bg-transparent'}`}
                  accessibilityRole="tab"
                  accessibilityLabel={tab}
                  accessibilityState={{ selected }}
                >
                  <Text className={`font-inter text-label-sm font-semibold ${selected ? 'text-primary-foreground' : 'text-text-muted'}`} maxFontSizeMultiplier={1.15}>
                    {tab}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </FadeIn>

        <View>
          {activeTab === 'About' ? (
            <FadeIn delay={0}>
              <View className="rounded-xl border border-border bg-surface p-4" style={raisedShadow}>
                <Text className="font-inter text-title-md font-bold text-text" maxFontSizeMultiplier={1.2}>
                  About the doctor
                </Text>
                <Text className="mt-2 font-inter text-body-md leading-6 text-text-muted" maxFontSizeMultiplier={1.25}>
                  {DOCTOR.bio}
                </Text>
                <TouchableOpacity className="mt-4 h-10 self-start items-center justify-center rounded-pill border border-border bg-surface px-4" activeOpacity={0.82}>
                  <Text className="font-inter text-label-sm font-semibold text-text" maxFontSizeMultiplier={1.15}>
                    Read more
                  </Text>
                </TouchableOpacity>
              </View>
            </FadeIn>
          ) : null}

          {activeTab === 'Reviews' ? (
            <StaggerContainer staggerDelay={80}>
              <View className="items-center rounded-xl border border-border bg-surface p-4" style={raisedShadow}>
                <Text className="font-inter text-display font-bold text-text" maxFontSizeMultiplier={1.1}>
                  {DOCTOR.rating}
                </Text>
                <View className="my-2 flex-row gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={18} color={star <= Math.round(DOCTOR.rating) ? colors.warning : colors.borderStrong} weight="fill" />
                  ))}
                </View>
                <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                  {DOCTOR.reviews}+ verified ratings
                </Text>
              </View>

              {REVIEWS.map((review) => (
                <View key={review.id} className="rounded-xl border border-border bg-surface p-4" style={raisedShadow}>
                  <View style={reviewHeaderStyle}>
                    <View className="h-9 w-9 items-center justify-center rounded-pill bg-surface-muted">
                      <User size={16} color={colors.icon} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-inter text-label-sm font-semibold text-text" maxFontSizeMultiplier={1.15}>
                        {review.author}
                      </Text>
                      <Text className="font-inter text-micro text-text-subtle" maxFontSizeMultiplier={1.1}>
                        {review.date}
                      </Text>
                    </View>
                  </View>
                  <View className="my-3 flex-row gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={12} color={star <= review.rating ? colors.warning : colors.borderStrong} weight="fill" />
                    ))}
                  </View>
                  <Text className="font-inter text-body-md text-text" maxFontSizeMultiplier={1.25}>
                    {review.text}
                  </Text>
                </View>
              ))}
            </StaggerContainer>
          ) : null}

          {activeTab === 'Availability' ? (
            <StaggerContainer staggerDelay={60}>
              {AVAILABILITY.map((day) => (
                <View key={day.day} className="rounded-xl border border-border bg-surface p-4" style={raisedShadow}>
                  <Text className="mb-3 font-inter text-label-md font-semibold text-text" maxFontSizeMultiplier={1.15}>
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
                </View>
              ))}
            </StaggerContainer>
          ) : null}
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 border-t border-border bg-background px-screen-padding py-4">
        <TouchableOpacity
          className="h-button-height items-center justify-center rounded-pill bg-primary"
          onPress={handleBook}
          activeOpacity={0.82}
          accessibilityRole="button"
          accessibilityLabel="Book appointment"
        >
          <Text className="font-inter text-label-md font-semibold text-primary-foreground">Book Now</Text>
        </TouchableOpacity>
      </View>

      {showBookingSheet ? (
        <BookingConfirmationSheet
          doctorName={DOCTOR.name}
          date={selectedTime?.split('-')[0] ?? 'Mon'}
          time={selectedTime?.split('-')[1] ?? '09:00 AM'}
          onConfirm={handleConfirmBooking}
          onDismiss={() => setShowBookingSheet(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}

function DoctorStat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 rounded-xl bg-surface-muted px-3 py-3">
      <Text className="font-inter text-title-md font-bold text-text" maxFontSizeMultiplier={1.15}>
        {value}
      </Text>
      <Text className="mt-0.5 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.15}>
        {label}
      </Text>
    </View>
  );
}
