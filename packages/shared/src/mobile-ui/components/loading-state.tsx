import React from 'react';
import { ActivityIndicator, Text } from 'react-native';

import { mobileColorTokens } from '../tokens.js';
import { SurfaceCard } from './surface-card.js';
import { resolveBodyStyle, resolveHeadingStyle, type MobilePersona } from './shared.js';

type LoadingStateProps = {
  title?: string;
  body?: string;
  persona?: MobilePersona;
};

export function LoadingState({
  title = 'Loading',
  body = 'Fetching the latest information.',
  persona = 'patient',
}: LoadingStateProps) {
  return React.createElement(
    SurfaceCard,
    { persona },
    React.createElement(ActivityIndicator, {
      color: mobileColorTokens.primary,
      size: 'small',
    }),
    React.createElement(Text, { style: resolveHeadingStyle(persona) }, title),
    React.createElement(Text, { style: resolveBodyStyle() }, body),
  );
}
