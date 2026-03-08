'use client'

import { useSyncExternalStore, type ComponentProps, type ReactNode } from 'react'
import { ResponsiveContainer } from 'recharts'

type ResponsiveContainerBaseProps = Omit<
  ComponentProps<typeof ResponsiveContainer>,
  'children' | 'width' | 'height' | 'minWidth' | 'minHeight'
>

interface ResponsiveChartContainerProps extends ResponsiveContainerBaseProps {
  children: ReactNode
}

function subscribeToClientReady() {
  return () => {}
}

export function ResponsiveChartContainer({
  children,
  ...props
}: ResponsiveChartContainerProps) {
  const mounted = useSyncExternalStore(
    subscribeToClientReady,
    () => true,
    () => false,
  )

  if (!mounted) {
    return null
  }

  return (
    <ResponsiveContainer
      width="100%"
      height="100%"
      minWidth={0}
      minHeight={1}
      {...props}
    >
      {children}
    </ResponsiveContainer>
  )
}
