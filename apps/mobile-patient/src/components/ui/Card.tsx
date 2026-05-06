import { View, type ViewProps } from 'react-native';
import { cn } from '../../lib/utils';

interface CardProps extends ViewProps {
  variant?: 'default' | 'selected' | 'muted';
}

export function Card({ variant = 'default', className, children, ...props }: CardProps) {
  const styles = {
    default: 'bg-surface dark:bg-surface-dark rounded-xl border border-border dark:border-border-dark',
    selected: 'bg-primary dark:bg-primary-dark rounded-xl',
    muted: 'bg-surface-muted dark:bg-surface-dark-muted rounded-xl border border-border dark:border-border-dark',
  };

  return (
    <View
      className={cn(styles[variant], 'p-card-padding', className)}
      style={[
        {
          shadowColor: '#101211',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: variant === 'default' ? 0.12 : 0.08,
          shadowRadius: 20,
          elevation: variant === 'default' ? 4 : 2,
        },
        props.style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
