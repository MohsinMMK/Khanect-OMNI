import React from 'react';

import {
  ScreenHeader,
  ScreenWrapper,
  SectionBlock,
  type MobilePersona,
} from '@khanect/shared';

type PatientScreenShellProps = {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  persona?: MobilePersona;
};

export function PatientScreenShell({
  title,
  subtitle,
  children,
  persona = 'patient',
}: PatientScreenShellProps) {
  return React.createElement(
    ScreenWrapper,
    { persona },
    React.createElement(
      SectionBlock,
      { persona },
      React.createElement(ScreenHeader, {
        persona,
        subtitle,
        title,
      }),
      children,
    ),
  );
}
