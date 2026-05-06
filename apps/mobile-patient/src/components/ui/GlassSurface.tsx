import { Platform, View, type ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';
import { cn } from '../../lib/utils';
import { colors } from '../../constants/colors';

/**
 * Contextual glass overlay ONLY. Do not use for body text, forms, or long-form medical data.
 * Suitable for map overlays, sticky sub-headers, and contextual modals / bottom sheets.
 */
interface GlassSurfaceProps extends ViewProps {
  variant?: 'card' | 'dock' | 'pill';
  children: React.ReactNode;
}

const variantClasses = {
  card: 'rounded-xl overflow-hidden',
  dock: 'rounded-pill overflow-hidden',
  pill: 'rounded-pill overflow-hidden',
};

export function GlassSurface({ variant = 'card', className, children, ...props }: GlassSurfaceProps) {
  const blurContent = (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.glassSurfaceLight,
      }}
    >
      {children}
    </View>
  );

  return (
    <View
      className={cn(variantClasses[variant], className)}
      style={[
        {
          borderColor: colors.glassBorderLight,
          borderWidth: 1,
          shadowColor: '#101211',
          shadowOffset: { width: 0, height: 18 },
          shadowOpacity: Platform.OS === 'ios' ? 0.10 : 0.14,
          shadowRadius: 28,
          elevation: 8,
        },
        props.style,
      ]}
      {...props}
    >
      {Platform.OS === 'web' ? (
        blurContent
      ) : (
        <BlurView intensity={20} tint="light" blurMethod="dimezisBlurView" style={{ flex: 1 }}>
          {blurContent}
        </BlurView>
      )}
    </View>
  );
}
