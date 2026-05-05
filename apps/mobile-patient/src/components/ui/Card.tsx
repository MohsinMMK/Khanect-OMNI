import { View, type ViewProps } from 'react-native';
import { cn } from '../../lib/utils';

interface CardProps extends ViewProps {
  variant?: 'default' | 'selected' | 'muted';
}

export function Card({ variant = 'default', className, children, ...props }: CardProps) {
  const styles = {
    default: 'bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark',
    selected: 'bg-primary dark:bg-primary-dark rounded-lg',
    muted: 'bg-surface-muted dark:bg-surface-dark-muted rounded-lg',
  };

  return (
    <View className={cn(styles[variant], 'p-card-padding', className)} {...props}>
      {children}
    </View>
  );
}
