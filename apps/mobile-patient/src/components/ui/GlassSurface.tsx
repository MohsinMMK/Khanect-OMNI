import { Platform, View, type ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { cn } from '../../lib/utils';

interface GlassSurfaceProps extends ViewProps {
  variant?: 'card' | 'dock' | 'pill' | 'accent';
  children: React.ReactNode;
}

const variantClasses = {
  card: 'rounded-xl border border-white/70 dark:border-white/10 overflow-hidden',
  dock: 'rounded-pill border border-white/80 dark:border-white/10 overflow-hidden',
  pill: 'rounded-pill border border-white/75 dark:border-white/10 overflow-hidden',
  accent: 'rounded-xl border border-white/60 dark:border-white/10 overflow-hidden',
};

const gradientColors = {
  card: ['rgba(255,255,255,0.88)', 'rgba(255,255,255,0.62)', 'rgba(244,248,255,0.52)'] as const,
  dock: ['rgba(255,255,255,0.92)', 'rgba(255,255,255,0.68)', 'rgba(241,246,255,0.56)'] as const,
  pill: ['rgba(255,255,255,0.96)', 'rgba(255,255,255,0.72)'] as const,
  accent: ['rgba(45,144,255,0.92)', 'rgba(107,91,255,0.86)', 'rgba(108,226,255,0.72)'] as const,
};

export function GlassSurface({ variant = 'card', className, children, ...props }: GlassSurfaceProps) {
  const content = (
    <LinearGradient
      colors={gradientColors[variant]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <View className="bg-white/20 dark:bg-white/5" style={{ flex: 1 }}>
        {children}
      </View>
    </LinearGradient>
  );

  return (
    <View
      className={cn(variantClasses[variant], className)}
      style={[
        {
          shadowColor: '#8EA5C9',
          shadowOffset: { width: 0, height: 18 },
          shadowOpacity: Platform.OS === 'ios' ? 0.22 : 0.16,
          shadowRadius: 28,
          elevation: 8,
        },
        props.style,
      ]}
      {...props}
    >
      {Platform.OS === 'web' ? (
        content
      ) : (
        <BlurView intensity={variant === 'accent' ? 22 : 36} tint="light" style={{ flex: 1 }}>
          {content}
        </BlurView>
      )}
    </View>
  );
}
