import React from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { resolveBodyStyle, resolveHeadingStyle, type MobilePersona } from './shared.js';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  persona?: MobilePersona;
  style?: StyleProp<ViewStyle>;
};

export function ScreenHeader({
  title,
  subtitle,
  persona = 'patient',
  style,
}: ScreenHeaderProps) {
  return React.createElement(
    View,
    { style: [{ gap: 4 }, style] },
    React.createElement(Text, { style: resolveHeadingStyle(persona) }, title),
    subtitle ? React.createElement(Text, { style: resolveBodyStyle() }, subtitle) : null,
  );
}
