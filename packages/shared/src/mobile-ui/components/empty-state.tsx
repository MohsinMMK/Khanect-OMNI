import React from 'react';
import { Text } from 'react-native';

import { SurfaceCard } from './surface-card.js';
import { resolveBodyStyle, resolveHeadingStyle, type MobilePersona } from './shared.js';

type EmptyStateProps = {
  title: string;
  body: string;
  persona?: MobilePersona;
};

export function EmptyState({ title, body, persona = 'patient' }: EmptyStateProps) {
  return React.createElement(
    SurfaceCard,
    { persona },
    React.createElement(Text, { style: resolveHeadingStyle(persona) }, title),
    React.createElement(Text, { style: resolveBodyStyle() }, body),
  );
}
