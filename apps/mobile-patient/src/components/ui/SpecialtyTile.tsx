import { TouchableOpacity, View, Text } from 'react-native';
import { cn } from '../../lib/utils';

interface SpecialtyTileProps {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
  selected?: boolean;
}

export function SpecialtyTile({ icon, label, onPress, selected }: SpecialtyTileProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      className={cn(
        'items-center justify-center p-md rounded-lg flex-1 aspect-square',
        selected
          ? 'bg-primary dark:bg-primary-dark'
          : 'bg-surface-muted dark:bg-surface-dark-muted'
      )}
    >
      <View
        className={cn(
          'w-12 h-12 rounded-full items-center justify-center mb-2',
          selected
            ? 'bg-primary-active dark:bg-white/20'
            : 'bg-surface dark:bg-surface-dark'
        )}
      >
        {icon}
      </View>
      <Text
        className={cn(
          'text-label-sm font-inter text-center',
          selected ? 'text-primary-foreground dark:text-primary-dark-foreground' : 'text-icon dark:text-dark-icon'
        )}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}
