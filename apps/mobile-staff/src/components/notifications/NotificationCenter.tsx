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
      <View className="flex-1 bg-black/60">
        <TouchableOpacity
          activeOpacity={1}
          className="flex-1"
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close notifications"
        />

        <View
          className={cn(
            'rounded-t-3xl bg-white',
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
              className="text-lg font-bold text-ink"
              maxFontSizeMultiplier={1.2}
            >
              Notifications
            </Text>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.82}
              className="h-10 w-10 items-center justify-center rounded-full bg-muted"
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <X size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center gap-3 px-5 pb-4">
            <TouchableOpacity
              onPress={() => {
                haptics.light();
                void markAllRead();
              }}
              activeOpacity={0.82}
              className="flex-row items-center gap-1.5 rounded-full bg-muted px-3 py-2"
              accessibilityRole="button"
              accessibilityLabel="Mark all as read"
            >
              <Checks size={16} color={colors.primary} />
              <Text
                className="text-xs font-semibold text-primary"
                maxFontSizeMultiplier={1.1}
              >
                Mark all read
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleClearAll}
              activeOpacity={0.82}
              className="flex-row items-center gap-1.5 rounded-full bg-error-subtle px-3 py-2"
              accessibilityRole="button"
              accessibilityLabel="Clear all notifications"
            >
              <Trash size={16} color={colors.destructive} />
              <Text
                className="text-xs font-semibold text-destructive"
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
                <View className="h-14 w-14 items-center justify-center rounded-full bg-muted">
                  <Bell size={28} color={colors.mutedForeground} />
                </View>
                <Text
                  className="mt-3 text-center text-sm text-muted-foreground"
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
                      ? 'border-border bg-muted'
                      : 'border-primary bg-primary-subtle'
                  )}
                >
                  <View className="flex-row items-start justify-between gap-3">
                    <View className="flex-1">
                      <Text
                        className="text-sm font-semibold text-ink"
                        maxFontSizeMultiplier={1.2}
                      >
                        {n.title}
                      </Text>
                      <Text
                        className="mt-1 text-xs text-muted-foreground"
                        maxFontSizeMultiplier={1.25}
                      >
                        {n.body}
                      </Text>
                    </View>
                    <Text
                      className="text-[10px] text-muted-foreground"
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
