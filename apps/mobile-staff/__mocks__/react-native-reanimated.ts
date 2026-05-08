import React from 'react';
import { View } from 'react-native';

const createAnimatedComponent = (Component: any) => {
  return React.forwardRef((props: any, ref: any) => {
    return React.createElement(Component, { ref, ...props });
  });
};

const Animated = {
  View: createAnimatedComponent(View),
  createAnimatedComponent,
};

export default Animated;

export const useSharedValue = (initial: any) => ({ value: initial });
export const useAnimatedStyle = () => ({});
export const useAnimatedProps = () => ({});
export const useDerivedValue = (fn: any) => ({ value: fn() });
export const withSpring = (value: any) => value;
export const withTiming = (value: any) => value;
export const interpolate = () => 0;
export const Extrapolation = { CLAMP: 'clamp' };
export const runOnJS = (fn: any) => fn;
export const FadeInDown = { duration: () => ({}) };
