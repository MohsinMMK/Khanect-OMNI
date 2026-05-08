import { View, Text, Alert } from 'react-native';
import { Calendar, Heart, Flask } from 'phosphor-react-native';
import { formatDistanceToNow } from 'date-fns';
import { Card } from '../ui/Card';
import { AnimatedPressable } from '../animations/AnimatedPressable';
import { colors } from '../../constants/colors';
import type { TimelineEvent } from '../../lib/api/patient-self';

interface TimelineItemProps {
  event: TimelineEvent;
  isFirst: boolean;
  isLast: boolean;
  onPress?: (event: TimelineEvent) => void;
}

const kindConfig = {
  appointment: {
    icon: Calendar,
    color: colors.primary,
    bgColor: 'bg-primary/10',
    label: 'Appointment',
  },
  vital: {
    icon: Heart,
    color: colors.accent,
    bgColor: 'bg-accent/10',
    label: 'Vitals',
  },
  lab: {
    icon: Flask,
    color: colors.warning,
    bgColor: 'bg-warning/10',
    label: 'Lab Result',
  },
} as const;

export function TimelineItem({ event, isFirst, isLast, onPress }: TimelineItemProps) {
  const config = kindConfig[event.kind as keyof typeof kindConfig] ?? kindConfig.appointment;
  const Icon = config.icon;
  const relativeDate = formatDistanceToNow(new Date(event.occurred_at), { addSuffix: true });

  return (
    <View className="flex-row">
      {/* Left side: vertical line + icon dot */}
      <View className="w-10 items-center">
        {/* Top half line */}
        {!isFirst && <View className="w-px flex-1 bg-border" />}
        {isFirst && <View className="flex-1" />}

        {/* Icon dot */}
        <View
          className={`absolute top-1/2 h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full ${config.bgColor}`}
          style={{ borderWidth: 2, borderColor: config.color }}
        >
          <Icon size={16} color={config.color} weight="fill" />
        </View>
      </View>

      {/* Right side: card */}
      <View className="mb-3 flex-1 pl-2">
        <AnimatedPressable
          scale={0.98}
          hapticStyle="light"
          onPress={() => onPress?.(event)}
          accessibilityRole="button"
          accessibilityLabel={`${config.label}: ${event.title}`}
        >
          <Card className="rounded-xl border-border bg-surface">
            <View className="gap-1">
              <View className="flex-row items-center justify-between">
                <Text
                  className="font-inter text-label-xs font-semibold uppercase tracking-wide"
                  style={{ color: config.color }}
                  maxFontSizeMultiplier={1.1}
                >
                  {config.label}
                </Text>
                <Text className="font-inter text-body-xs text-text-subtle" maxFontSizeMultiplier={1.1}>
                  {relativeDate}
                </Text>
              </View>
              <Text className="font-inter text-title-sm font-semibold text-text" maxFontSizeMultiplier={1.2}>
                {event.title}
              </Text>
              {event.subtitle ? (
                <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                  {event.subtitle}
                </Text>
              ) : null}
            </View>
          </Card>
        </AnimatedPressable>
      </View>
    </View>
  );
}
