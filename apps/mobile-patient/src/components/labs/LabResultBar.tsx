import { Text, View } from 'react-native';
import { colors } from '../../constants/colors';

interface LabResultBarProps {
  value: number;
  min?: number;
  max?: number;
  unit?: string;
}

function clamp(n: number, minVal: number, maxVal: number): number {
  return Math.max(minVal, Math.min(maxVal, n));
}

export function LabResultBar({ value, min, max, unit }: LabResultBarProps) {
  const hasRange = typeof min === 'number' && typeof max === 'number' && max > min;

  return (
    <View className="gap-1.5">
      <View className="flex-row items-baseline gap-2">
        <Text className="font-inter text-headline-md font-bold text-text" maxFontSizeMultiplier={1.2}>
          {value}
        </Text>
        {unit ? (
          <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.15}>
            {unit}
          </Text>
        ) : null}
      </View>

      {hasRange ? (
        <View className="gap-2">
          {/* Bar track */}
          <View className="h-3 w-full rounded-full bg-surface-muted overflow-hidden">
            <View
              className="h-full rounded-full bg-primary"
              style={{ width: `${clamp(((value - min!) / (max! - min!)) * 100, 0, 100)}%` }}
            />
          </View>

          {/* Indicator dot at value position */}
          <View className="relative h-1 w-full">
            <View
              className="absolute top-0 h-3 w-0.5 rounded-full bg-text"
              style={{
                left: `${clamp(((value - min!) / (max! - min!)) * 100, 0, 100)}%`,
                transform: [{ translateX: -1 }],
              }}
            />
          </View>

          {/* Min / Max labels */}
          <View className="flex-row justify-between">
            <Text className="font-inter text-body-xs text-text-muted" maxFontSizeMultiplier={1.15}>
              {min} {unit}
            </Text>
            <Text className="font-inter text-body-xs text-text-muted" maxFontSizeMultiplier={1.15}>
              {max} {unit}
            </Text>
          </View>
        </View>
      ) : (
        <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
          No reference range available
        </Text>
      )}
    </View>
  );
}
