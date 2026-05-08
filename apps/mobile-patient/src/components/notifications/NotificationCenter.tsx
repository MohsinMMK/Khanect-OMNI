import { useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { X, Checks, Trash, Bell } from 'phosphor-react-native';
import { formatDistanceToNow } from 'date-fns';
import { colors } from '../../constants/colors';
import { cn } from '../../lib/utils';
import { useNotifications } from '../../hooks/useNotifications';
import { useHaptics } from '../../hooks/useHaptics';

interface NotificationCenterProps {
  visible: boolean;
  onClose: () => void;
}

export function NotificationCenter({ visible, onClose }: NotificationCenterProps) {
  const { notifications, markAllRead, clearAll } = useNotifications();
  const haptics = useHaptics();

  useEffect(() => {
    if (visible) {
      void markAllRead();
    }
  }, [visible, markAllRead]);

  const handleClearAll = () => {
    haptics.medium();
    void clearAll();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <View className="flex-1 bg-overlay/60">
        <TouchableOpacity
          activeOpacity={1}
          className="flex-1"
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close notifications"
        />

        <View
          className={cn(
            'rounded-t-3xl bg-surface dark:bg-surface-dark',
            Platform.OS === 'ios' ? 'pb-10' : 'pb-6'
          )}
          style={{
            shadowColor: '#101211',
            shadowOffset: { width: 0, height: -8 },
            shadowOpacity: 0.1,
            shadowRadius: 24,
            elevation: 12,
          }}
        >
          <View className="flex-row items-center justify-between px-5 pt-5 pb-3">
            <Text
              className="font-inter text-headline-sm font-bold text-text dark:text-dark-text"
              maxFontSizeMultiplier={1.2}
            >
              Notifications
            </Text>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.82}
              className="h-10 w-10 items-center justify-center rounded-full bg-surface-muted dark:bg-dark-surface-muted"
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={20} color={colors.icon} />
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center gap-3 px-5 pb-4">
            <TouchableOpacity
              onPress={() => {
                haptics.light();
                void markAllRead();
              }}
              activeOpacity={0.82}
              className="flex-row items-center gap-1.5 rounded-pill bg-surface-muted dark:bg-dark-surface-muted px-3 py-2"
              accessibilityRole="button"
              accessibilityLabel="Mark all as read"
            >
              <Checks size={16} color={colors.accent} />
              <Text
                className="font-inter text-label-sm font-semibold text-accent"
                maxFontSizeMultiplier={1.1}
              >
                Mark all read
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleClearAll}
              activeOpacity={0.82}
              className="flex-row items-center gap-1.5 rounded-pill bg-error-soft px-3 py-2"
              accessibilityRole="button"
              accessibilityLabel="Clear all notifications"
            >
              <Trash size={16} color={colors.error} />
              <Text
                className="font-inter text-label-sm font-semibold text-error"
                maxFontSizeMultiplier={1.1}
              >
                Clear all
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            className="px-5"
            contentContainerStyle={{ paddingBottom: 24, gap: 8 }}
            showsVerticalScrollIndicator={false}
          >
            {notifications.length === 0 ? (
              <View className="items-center py-12">
                <View className="h-14 w-14 items-center justify-center rounded-full bg-surface-muted dark:bg-dark-surface-muted">
                  <Bell size={28} color={colors.iconMuted} />
                </View>
                <Text
                  className="mt-3 text-center font-inter text-body-md text-text-muted dark:text-dark-text-muted"
                  maxFontSizeMultiplier={1.2}
                >
                  No notifications yet
                </Text>
              </View>
            ) : (
              notifications.map((n) => (
                <View
                  key={n.id}
                  className={cn(
                    'rounded-xl border p-4',
                    n.read
                      ? 'border-border bg-surface-muted dark:bg-dark-surface-muted'
                      : 'border-accent bg-accent-soft dark:bg-transparent'
                  )}
                >
                  <View className="flex-row items-start justify-between gap-3">
                    <View className="flex-1">
                      <Text
                        className="font-inter text-body-md font-semibold text-text dark:text-dark-text"
                        maxFontSizeMultiplier={1.2}
                      >
                        {n.title}
                      </Text>
                      <Text
                        className="mt-1 font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
                        maxFontSizeMultiplier={1.25}
                      >
                        {n.body}
                      </Text>
                    </View>
                    <Text
                      className="font-inter text-micro text-text-subtle dark:text-dark-text-muted"
                      maxFontSizeMultiplier={1.1}
                    >
                      {formatDistanceToNow(n.timestamp, { addSuffix: true })}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
