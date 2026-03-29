import React from 'react';
import { View } from 'react-native';

import { resolveCardStyle, type BaseChildrenProps } from './shared.js';

export function SurfaceCard({ children, persona = 'patient', style }: BaseChildrenProps) {
  return React.createElement(
    View,
    {
      style: [resolveCardStyle(persona), style],
    },
    children,
  );
}
