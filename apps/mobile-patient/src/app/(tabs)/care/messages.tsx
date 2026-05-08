import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { Bell } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '@khanect/shared';
import { colors } from '../../../constants/colors';
import { FadeIn } from '../../../components/animations';

interface NotificationMessage {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

// TODO: Replace with real notification API once push notification backend is ready
async function fetchNotifications(): Promise<NotificationMessage[]> {
  return [];
}

export default function MessagesScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);

  const loadNotifications = useCallback(async () => {
    const nextNotifications = await fetchNotifications();
    setNotifications(nextNotifications);
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadNotifications();
    } finally {
      setRefreshing(false);
    }
  }, [loadNotifications]);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        className="flex-1 px-screen-padding"
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 116, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <FadeIn delay={0}>
          <View>
            <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.2}>
              Stay updated on your healthcare
            </Text>
            <Text className="mt-1 font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25}>
              Notifications
            </Text>
          </View>
        </FadeIn>

        <View className="gap-3">
          {notifications.map((notification, index) => (
            <FadeIn key={notification.id} delay={index * 50} translateY={10}>
              <NotificationCard notification={notification} />
            </FadeIn>
          ))}

          {notifications.length === 0 ? (
            <View className="rounded-xl border border-border bg-surface p-4">
              <EmptyState persona="patient" title="Nothing here yet" body="No notifications are currently available." />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function NotificationCard({ notification }: { notification: NotificationMessage }) {
  const unread = !notification.read;

  return (
    <View className={`rounded-xl border bg-surface p-4 ${unread ? 'border-accent' : 'border-border'}`}>
      <View className="flex-row items-start gap-3">
        <View className={`h-11 w-11 items-center justify-center rounded-pill ${unread ? 'bg-accent-soft' : 'bg-surface-muted'}`}>
          <Bell color={unread ? colors.accent : colors.iconMuted} size={20} weight={unread ? 'bold' : 'regular'} />
        </View>
        <View className="flex-1">
          <View className="flex-row items-start justify-between gap-2">
            <Text className="flex-1 font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
              {notification.title}
            </Text>
            {unread ? (
              <View className="rounded-pill bg-accent px-2.5 py-1">
                <Text className="font-inter text-micro font-semibold text-primary-foreground">New</Text>
              </View>
            ) : null}
          </View>
          <Text className="mt-1 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.25}>
            {notification.message}
          </Text>
          <Text className="mt-2 font-inter text-body-sm text-text-subtle" maxFontSizeMultiplier={1.2}>
            {new Date(notification.createdAt).toLocaleDateString()}
          </Text>
        </View>
      </View>
    </View>
  );
}
