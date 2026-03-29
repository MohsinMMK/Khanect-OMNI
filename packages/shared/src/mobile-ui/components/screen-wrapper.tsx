import React from 'react';
import { View } from 'react-native';

import { resolveContainerStyle, type BaseChildrenProps } from './shared.js';

export function ScreenWrapper({ children, persona = 'patient', style }: BaseChildrenProps) {
  return React.createElement(
    View,
    {
      style: [resolveContainerStyle(persona), style],
    },
    children,
  );
}
