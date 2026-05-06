import { useCallback, useEffect, useMemo, useRef } from 'react';
import { View, Text } from 'react-native';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { CheckCircle, Calendar, Clock, User } from 'phosphor-react-native';
import { colors } from '../../constants/colors';
import { Button } from './Button';
import { AnimatedPressable } from '../animations/AnimatedPressable';
import { useHaptics } from '../../hooks/useHaptics';

interface BookingConfirmationSheetProps {
  doctorName: string;
  date: string;
  time: string;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function BookingConfirmationSheet({
  doctorName,
  date,
  time,
  onConfirm,
  onDismiss,
}: BookingConfirmationSheetProps) {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const haptics = useHaptics();
  const snapPoints = useMemo(() => ['44%'], []);

  useEffect(() => {
    bottomSheetRef.current?.present();
  }, []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />
    ),
    [],
  );

  const handleConfirm = useCallback(() => {
    haptics.success();
    bottomSheetRef.current?.dismiss();
    onConfirm();
  }, [haptics, onConfirm]);

  const handleDismiss = useCallback(() => {
    bottomSheetRef.current?.dismiss();
    onDismiss();
  }, [onDismiss]);

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      snapPoints={snapPoints}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      onDismiss={onDismiss}
      backgroundStyle={{ backgroundColor: colors.surface }}
      handleIndicatorStyle={{ backgroundColor: colors.borderStrong }}
    >
      <BottomSheetView className="px-screen-padding pb-8 pt-2">
        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-full bg-success-soft dark:bg-success-dark-soft items-center justify-center mb-4">
            <CheckCircle size={32} color={colors.success} weight="fill" />
          </View>
          <Text className="text-headline-md text-text dark:text-dark-text font-inter text-center" maxFontSizeMultiplier={1.2}>
            Confirm Booking
          </Text>
          <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter text-center mt-1" maxFontSizeMultiplier={1.3}>
            Review your appointment details
          </Text>
        </View>

        <View className="bg-surface-muted dark:bg-surface-dark-muted rounded-xl p-4 mb-6 gap-3">
          <View className="flex-row items-center gap-3">
            <User size={20} color={colors.iconMuted} />
            <Text className="text-body-md text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.3}>{doctorName}</Text>
          </View>
          <View className="flex-row items-center gap-3">
            <Calendar size={20} color={colors.iconMuted} />
            <Text className="text-body-md text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.3}>{date}</Text>
          </View>
          <View className="flex-row items-center gap-3">
            <Clock size={20} color={colors.iconMuted} />
            <Text className="text-body-md text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.3}>{time}</Text>
          </View>
        </View>

        <View className="gap-3">
          <Button variant="primary" onPress={handleConfirm}>
            Confirm Booking
          </Button>
          <AnimatedPressable scale={0.97} className="items-center py-3" onPress={handleDismiss}>
            <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>Cancel</Text>
          </AnimatedPressable>
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
}
