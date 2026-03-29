import React from 'react';
import { View } from 'react-native';

import { type BaseChildrenProps } from './shared.js';

export function SectionBlock({ children, persona = 'patient', style }: BaseChildrenProps) {
  const gap = persona === 'staff' ? 16 : 24;

  return React.createElement(
    View,
    {
      style: [{ gap }, style],
    },
    children,
  );
}
