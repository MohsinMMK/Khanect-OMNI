'use client'

import { cn } from '@/lib/utils'

interface InvertedCornerProps {
  position: 'top-right' | 'bottom-right'
  size?: number
  color?: string
  className?: string
}

export function InvertedCorner({
  position,
  size = 12,
  color = 'bg-zinc-700',
  className
}: InvertedCornerProps) {
  const isTop = position === 'top-right'

  return (
    <div
      className={cn(
        'absolute right-0 pointer-events-none hidden lg:block',
        color,
        isTop ? 'top-0 -translate-y-full' : 'bottom-0 translate-y-full',
        className
      )}
      style={{
        width: size,
        height: size,
      }}
    >
      <div
        className="bg-card"
        style={{
          width: size,
          height: size,
          borderRadius: isTop
            ? `0 0 ${size}px 0`   // bottom-right rounded for top corner
            : `0 ${size}px 0 0`,  // top-right rounded for bottom corner
        }}
      />
    </div>
  )
}
