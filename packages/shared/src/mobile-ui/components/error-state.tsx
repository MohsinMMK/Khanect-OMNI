import React from 'react';
import { Text } from 'react-native';

import { SurfaceCard } from './surface-card.js';
import { resolveBodyStyle, resolveHeadingStyle, type MobilePersona } from './shared.js';

type ErrorStateProps = {
  title: string;
  body: string;
  persona?: MobilePersona;
};

export function ErrorState({ title, body, persona = 'patient' }: ErrorStateProps) {
  const headingStyle = resolveHeadingStyle(persona);

  return React.createElement(
    SurfaceCard,
    { persona, style: { borderColor: '#dc2626' } },
    React.createElement(Text, { style: [headingStyle, { color: '#dc2626' }] }, title),
    React.createElement(Text, { style: resolveBodyStyle() }, body),
  );
}
