import React from 'react';
import { Text, View } from 'react-native';

import { mobileColorTokens } from '../tokens.js';
import { mobileTypography } from '../typography.js';

type StatusBadgeTone = 'neutral' | 'info' | 'warning' | 'success' | 'destructive';

type StatusBadgeProps = {
  label: string;
  tone?: StatusBadgeTone;
};

const badgeBackgrounds: Record<StatusBadgeTone, string> = {
  neutral: mobileColorTokens.surfaceMuted,
  info: mobileColorTokens.info,
  warning: mobileColorTokens.warning,
  success: mobileColorTokens.success,
  destructive: mobileColorTokens.destructive,
};

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  return React.createElement(
    View,
    {
      style: {
        alignSelf: 'flex-start',
        backgroundColor: badgeBackgrounds[tone],
        borderRadius: 999,
        minHeight: 18,
        minWidth: 18,
        paddingHorizontal: 8,
        paddingVertical: 4,
      },
    },
    React.createElement(
      Text,
      {
        style: {
          color: tone === 'neutral' ? mobileColorTokens.foreground : mobileColorTokens.primaryForeground,
          fontSize: mobileTypography.label.size,
          fontWeight: mobileTypography.label.weight,
          lineHeight: mobileTypography.label.size * mobileTypography.label.lineHeight,
        },
      },
      label,
    ),
  );
}
