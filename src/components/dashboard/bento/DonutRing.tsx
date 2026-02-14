import { cn } from '@/lib/utils'
import type { DonutSegment } from './types'

interface DonutRingProps {
  segments: DonutSegment[]
  size?: number
  strokeWidth?: number
  gap?: number
  startAngle?: number
  trackColor?: string
  trackOpacity?: number
  className?: string
}

interface RingPath {
  key: string
  color: string
  dashArray: string
  dashOffset: number
}

export function DonutRing({
  segments,
  size = 170,
  strokeWidth = 18,
  gap = 4,
  startAngle = -90,
  trackColor = 'var(--background)',
  trackOpacity = 0.14,
  className,
}: DonutRingProps) {
  const center = size / 2
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  const safeGap = total > 0
    ? Math.min(Math.max(gap, 0), circumference / Math.max(segments.length * 2, 1))
    : 0
  const drawableCircumference = circumference - safeGap * segments.length

  const paths: RingPath[] = []
  let consumedLength = 0

  if (total > 0) {
    for (let index = 0; index < segments.length; index += 1) {
      const segment = segments[index]
      const segmentLength = Math.max(0, (segment.value / total) * drawableCircumference)
      const dashOffset = -(consumedLength + index * safeGap)

      paths.push({
        key: segment.key,
        color: segment.color,
        dashArray: `${segmentLength} ${circumference - segmentLength}`,
        dashOffset,
      })

      consumedLength += segmentLength
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={cn('block', className)}
      role="img"
      aria-hidden="true"
    >
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={trackColor}
        strokeOpacity={trackOpacity}
        strokeWidth={strokeWidth}
      />
      {paths.map((path) => (
        <circle
          key={path.key}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={path.color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={path.dashArray}
          strokeDashoffset={path.dashOffset}
          transform={`rotate(${startAngle} ${center} ${center})`}
        />
      ))}
    </svg>
  )
}
