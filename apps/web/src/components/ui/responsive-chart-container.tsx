'use client'

import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { ResponsiveContainer } from 'recharts'

type ResponsiveContainerBaseProps = Omit<
  ComponentProps<typeof ResponsiveContainer>,
  'children' | 'width' | 'height' | 'minWidth' | 'minHeight'
>

interface ResponsiveChartContainerProps extends ResponsiveContainerBaseProps {
  children: ReactNode
}

export function ResponsiveChartContainer({
  children,
  ...props
}: ResponsiveChartContainerProps) {
  const [mounted, setMounted] = useState(false)

  // eslint-disable-next-line react-hooks/set-state-in-effect -- chart container only mounts client-side to avoid prerender warnings
  useEffect(() => {
    setMounted(true)
  }, [])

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
