import { View, Text } from 'react-native';
import { cn } from '../../lib/utils';

interface StatProps {
  label: string;
  value: string;
  className?: string;
}

export function Stat({ label, value, className }: StatProps) {
  return (
    <View
      className={cn(
        'bg-surface-muted dark:bg-surface-dark-muted rounded-md p-sm items-center flex-1',
        className
      )}
    >
      <Text className="text-title-md text-text dark:text-dark-text font-inter">{value}</Text>
      <Text className="text-micro text-text-muted dark:text-dark-text-muted font-inter mt-1">{label}</Text>
    </View>
  );
}
