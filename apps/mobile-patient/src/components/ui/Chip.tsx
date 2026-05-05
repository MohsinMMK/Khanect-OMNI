import { TouchableOpacity, Text, type TouchableOpacityProps } from 'react-native';
import { cn } from '../../lib/utils';

interface ChipProps extends TouchableOpacityProps {
  selected?: boolean;
  children: string;
  size?: 'sm' | 'md';
}

export function Chip({ selected, children, size = 'sm', className, ...props }: ChipProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      className={cn(
        'items-center justify-center rounded-pill',
        size === 'sm' ? 'px-3 py-1.5' : 'px-4 py-2',
        selected
          ? 'bg-primary dark:bg-primary-dark'
          : 'bg-surface-muted dark:bg-surface-dark-muted',
        className
      )}
      {...props}
    >
      <Text
        className={cn(
          'font-inter font-semibold',
          size === 'sm' ? 'text-micro' : 'text-label-sm',
          selected ? 'text-primary-foreground dark:text-primary-dark-foreground' : 'text-text dark:text-dark-text'
        )}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}
