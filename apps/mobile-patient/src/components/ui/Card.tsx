import { View, type ViewProps } from 'react-native';
import { cn } from '../../lib/utils';
import { GlassSurface } from './GlassSurface';

interface CardProps extends ViewProps {
  variant?: 'default' | 'selected' | 'muted' | 'glass' | 'gradient';
}

export function Card({ variant = 'default', className, children, ...props }: CardProps) {
  if (variant === 'glass' || variant === 'gradient') {
    return (
      <GlassSurface variant={variant === 'gradient' ? 'accent' : 'card'} className={cn(className)} {...props}>
        <View className="p-card-padding">{children}</View>
      </GlassSurface>
    );
  }

  const styles = {
    default: 'bg-white/85 dark:bg-surface-dark/85 rounded-xl border border-white/70 dark:border-border-dark',
    selected: 'bg-primary dark:bg-primary-dark rounded-xl',
    muted: 'bg-white/55 dark:bg-surface-dark-muted/70 rounded-xl border border-white/60 dark:border-border-dark',
  };

  return (
    <View
      className={cn(styles[variant], 'p-card-padding', className)}
      style={[
        {
          shadowColor: '#8EA5C9',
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
