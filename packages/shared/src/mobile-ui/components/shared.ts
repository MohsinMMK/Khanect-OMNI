import type { ReactNode } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

import { mobileColorTokens } from '../tokens.js';
import { mobilePersonas, type MobilePersona } from '../personas.js';
import { mobileTypography } from '../typography.js';

export type { MobilePersona } from '../personas.js';

export type PersonaProp = {
  persona?: MobilePersona;
};

export type BaseChildrenProps = PersonaProp & {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function resolvePersona(persona: MobilePersona = 'patient') {
  return mobilePersonas[persona];
}

export function resolveContainerStyle(persona: MobilePersona = 'patient'): ViewStyle {
  const selectedPersona = resolvePersona(persona);

  return {
    backgroundColor: selectedPersona.background,
    gap: selectedPersona.density.screenGap,
    paddingHorizontal: 16,
    paddingVertical: 16,
  };
}

export function resolveCardStyle(persona: MobilePersona = 'patient'): ViewStyle {
  const selectedPersona = resolvePersona(persona);

  return {
    backgroundColor: selectedPersona.surface,
    borderColor: mobileColorTokens.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: selectedPersona.density.inlineGap,
    padding: selectedPersona.density.cardPadding,
  };
}

export function resolveHeadingStyle(persona: MobilePersona = 'patient'): TextStyle {
  const selectedPersona = resolvePersona(persona);

  return {
    color: selectedPersona.accent,
    fontSize: mobileTypography.heading.size,
    fontWeight: mobileTypography.heading.weight,
    lineHeight: mobileTypography.heading.size * mobileTypography.heading.lineHeight,
  };
}

export function resolveBodyStyle(): TextStyle {
  return {
    color: mobileColorTokens.foreground,
    fontSize: mobileTypography.body.size,
    fontWeight: mobileTypography.body.weight,
    lineHeight: mobileTypography.body.size * mobileTypography.body.lineHeight,
  };
}
