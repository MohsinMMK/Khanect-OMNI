import React from 'react';

import {
  ScreenHeader,
  ScreenWrapper,
  SectionBlock,
  type MobilePersona,
} from '@khanect/shared';

type StaffScreenShellProps = {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  persona?: MobilePersona;
};

export function StaffScreenShell({
  title,
  subtitle,
  children,
  persona = 'staff',
}: StaffScreenShellProps) {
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
