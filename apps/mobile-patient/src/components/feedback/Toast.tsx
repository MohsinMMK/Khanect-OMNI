import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { View, Text, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { CheckCircle, Warning, XCircle, Info } from 'phosphor-react-native';
import { colors } from '../../constants/colors';

const { width } = Dimensions.get('window');

const AnimatedView = Animated.createAnimatedComponent(View);

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType>({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

const toastIcons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle size={20} color={colors.success} weight="fill" />,
  error: <XCircle size={20} color={colors.error} weight="fill" />,
  warning: <Warning size={20} color={colors.warning} weight="fill" />,
  info: <Info size={20} color={colors.info} weight="fill" />,
};

const toastBg: Record<ToastType, string> = {
  success: 'bg-success-soft dark:bg-success-dark-soft border-success-soft',
  error: 'bg-error-soft dark:bg-error-dark-soft border-error-soft',
  warning: 'bg-warning-soft dark:bg-warning-dark-soft border-warning-soft',
  info: 'bg-info-soft dark:bg-info-dark-soft border-info-soft',
};

const toastText: Record<ToastType, string> = {
  success: 'text-success',
  error: 'text-error',
  warning: 'text-warning',
  info: 'text-info',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-20);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    opacity.value = withTiming(0, { duration: 200 });
    translateY.value = withTiming(-20, { duration: 200 }, () => {
      runOnJS(setToast)(null);
    });
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const id = Date.now().toString();
      setToast({ id, message, type });
      opacity.value = 0;
      translateY.value = -20;
      opacity.value = withTiming(1, { duration: 300 });
      translateY.value = withTiming(0, { duration: 300 });
      timerRef.current = setTimeout(() => {
        hide();
      }, 3000);
    },
    [hide]
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <AnimatedView
          style={[
            { position: 'absolute', top: 60, left: 16, right: 16, zIndex: 9999, width: width - 32 },
            animatedStyle,
          ]}
        >
          <View
            className={`flex-row items-center gap-2 rounded-xl border p-4 shadow-lg ${toastBg[toast.type]}`}
          >
            {toastIcons[toast.type]}
            <Text className={`flex-1 text-body-md font-inter ${toastText[toast.type]}`}>
              {toast.message}
            </Text>
          </View>
        </AnimatedView>
      )}
    </ToastContext.Provider>
  );
}
