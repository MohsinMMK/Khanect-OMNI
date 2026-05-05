import { View, TextInput, type TextInputProps } from 'react-native';
import { cn } from '../../lib/utils';

interface InputProps extends TextInputProps {
  icon?: React.ReactNode;
  containerClassName?: string;
}

export function Input({ icon, containerClassName, className, ...props }: InputProps) {
  return (
    <View
      className={cn(
        'flex-row items-center bg-input dark:bg-dark-input rounded-md border border-border dark:border-border-dark px-4 h-field-height',
        containerClassName
      )}
    >
      {icon && <View className="mr-3">{icon}</View>}
      <TextInput
        className={cn('flex-1 text-text dark:text-dark-text text-body-md font-inter', className)}
        placeholderTextColor="#98A2B3"
        {...props}
      />
    </View>
  );
}
