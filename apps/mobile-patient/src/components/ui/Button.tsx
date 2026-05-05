import { TouchableOpacity, Text, ActivityIndicator, type TouchableOpacityProps } from 'react-native';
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
  const baseStyles = 'items-center justify-center font-inter';

  const variantStyles = {
    primary: 'bg-primary dark:bg-primary-dark rounded-pill',
    secondary: 'bg-surface-muted dark:bg-surface-dark-muted rounded-pill',
    outline: 'border border-border dark:border-border-dark rounded-pill bg-transparent',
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

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled || isLoading}
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className, (disabled || isLoading) && 'opacity-50')}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={variant === 'primary' ? '#FFFFFF' : '#101828'} />
      ) : typeof children === 'string' ? (
        <Text className={textStyles[variant]}>{children}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}
