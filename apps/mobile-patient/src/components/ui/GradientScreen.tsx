import { View, type ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { cn } from '../../lib/utils';

/**
 * @deprecated Use a solid background-color screen instead. DESIGN.md v1.0.0 prohibits decorative gradients.
 */
interface GradientScreenProps extends ViewProps {
  children: React.ReactNode;
}

export function GradientScreen({ children, className, ...props }: GradientScreenProps) {
  return (
    <LinearGradient
      colors={['#F7FAFF', '#EEF4FF', '#F8F8F5', '#FFFFFF']}
      locations={[0, 0.34, 0.72, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className={cn('flex-1', className)}
      {...props}
    >
      <View
        pointerEvents="none"
        className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-info/20 dark:bg-info/10"
      />
      <View
        pointerEvents="none"
        className="absolute top-44 -left-20 w-64 h-64 rounded-full bg-accent/20 dark:bg-accent/10"
      />
      <View
        pointerEvents="none"
        className="absolute bottom-10 right-4 w-52 h-52 rounded-full bg-[#6CE2FF]/20"
      />
      {children}
    </LinearGradient>
  );
}
