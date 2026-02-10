'use client'

import { cn } from '@/lib/utils'

interface InvertedCornerProps {
  position: 'top-right' | 'bottom-right'
  size?: number
  color?: string  // Tailwind class e.g., 'bg-accent-pink/30'
  className?: string
}

// Map Tailwind classes to rgba values for box-shadow
const colorMap: Record<string, string> = {
  'bg-accent-pink/60': 'rgba(142, 171, 200, 0.6)',
  'bg-accent-green/60': 'rgba(227, 236, 244, 0.6)',
  'bg-accent-yellow/60': 'rgba(94, 131, 174, 0.6)',
  'bg-accent-sage/60': 'rgba(183, 203, 223, 0.6)',
}

/**
 * InvertedCorner creates a concave (inverted) border-radius effect.
 *
 * Uses the background color (cream) with a border-radius to create
 * a "cutout" effect that reveals the selected card color beneath.
 * This creates the smooth "liquid tab" connection between the
 * selected PatientList item and the VisitDetails panel.
 */
export function InvertedCorner({
  position,
  size = 16,
  color = 'bg-accent-pink/60',
  className
}: InvertedCornerProps) {
  const isTop = position === 'top-right'
  // Use the selected card color for the box-shadow (fills the corner with the card color)
  const shadowColor = colorMap[color] || colorMap['bg-accent-pink/60']

  return (
    <div
      className={cn(
        'absolute right-0 pointer-events-none transition-opacity duration-150 ease-out hidden lg:block',
        isTop ? 'top-0 -translate-y-full' : 'bottom-0 translate-y-full',
        className
      )}
      style={{
        width: size,
        height: size,
      }}
    >
      {/*
        Cream-colored element with rounded corner creates the visual "cutout".
        The rounded corner reveals the selected card/Visit Details color beneath.
      */}
      <div
        className="bg-cream"
        style={{
          width: size,
          height: size,
          borderRadius: isTop
            ? `0 0 0 ${size}px`  // bottom-left rounded for top corner
            : `${size}px 0 0 0`, // top-left rounded for bottom corner
        }}
      />
    </div>
  )
}
