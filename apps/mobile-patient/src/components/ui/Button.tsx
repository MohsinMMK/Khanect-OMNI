import { Platform, TouchableOpacity, Text, ActivityIndicator, View, type TouchableOpacityProps } from 'react-native';
import { cn } from '../../lib/utils';

interface ButtonProps extends TouchableOpacityProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  isLoading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'lg',
  children,
  isLoading,
  disabled,
  className,
  ...props
}: ButtonProps) {
  const baseStyles = 'items-center justify-center font-inter overflow-hidden';

  const variantStyles = {
    primary: 'bg-primary dark:bg-primary-dark rounded-pill',
    secondary: 'bg-white/75 dark:bg-surface-dark-muted rounded-pill border border-white/70 dark:border-border-dark',
    outline: 'border border-white/80 dark:border-border-dark rounded-pill bg-white/20 dark:bg-transparent',
    ghost: 'bg-transparent rounded-pill',
  };

  const sizeStyles = {
    sm: 'h-tab-height px-4',
    md: 'h-field-height px-5',
    lg: 'h-button-height px-6',
  };

  const textStyles = {
    primary: 'text-primary-foreground dark:text-primary-dark-foreground font-semibold text-label-md',
    secondary: 'text-text dark:text-dark-text font-semibold text-label-md',
    outline: 'text-text dark:text-dark-text font-semibold text-label-md',
    ghost: 'text-text dark:text-dark-text font-semibold text-label-md',
  };

  const content = isLoading ? (
    <ActivityIndicator size="small" color={variant === 'primary' ? '#FFFFFF' : '#101828'} />
  ) : typeof children === 'string' ? (
    <Text className={textStyles[variant]}>{children}</Text>
  ) : (
    children
  );

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled || isLoading}
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className, (disabled || isLoading) && 'opacity-50')}
      style={[
        variant === 'primary'
          ? {
              shadowColor: '#101211',
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: Platform.OS === 'ios' ? 0.12 : 0.18,
              shadowRadius: 20,
              elevation: 6,
            }
          : undefined,
        props.style,
      ]}
      {...props}
    >
      <View className="items-center justify-center">{content}</View>
    </TouchableOpacity>
  );
}
