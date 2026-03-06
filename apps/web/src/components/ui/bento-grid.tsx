'use client'

import { ReactNode } from 'react'
import { ArrowRight } from '@/components/icons/phosphor'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const colorVariants = {
  default: 'bg-white dark:bg-black',
  yellow: 'bg-accent-yellow',
  pink: 'bg-accent-pink',
  sage: 'bg-accent-sage',
  sky: 'bg-accent-green',
}

export interface BentoGridProps {
  children: ReactNode
  className?: string
}

export function BentoGrid({ children, className }: BentoGridProps) {
  return (
    <div
      className={cn(
        'grid w-full auto-rows-[6rem] grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5',
        className
      )}
    >
      {children}
    </div>
  )
}

export interface BentoCardProps {
  name: string
  className?: string
  background?: ReactNode
  Icon?: React.ComponentType<{ className?: string }>
  description?: string
  href?: string
  cta?: string
  colorVariant?: keyof typeof colorVariants
}

export function BentoCard({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta,
  colorVariant = 'default',
}: BentoCardProps) {
  // Content-only mode: when no Icon is provided, just render the background as main content
  const isContentOnly = !Icon && !description && !href

  return (
    <div
      className={cn(
        'group relative col-span-1 flex flex-col justify-between overflow-hidden rounded-2xl',
        'border border-transparent',
        'transform-gpu transition-all duration-300',
        'hover:shadow-lg hover:scale-[1.02]',
        colorVariants[colorVariant],
        className
      )}
    >
      {isContentOnly ? (
        // Content-only mode: background IS the content
        <div className="relative h-full">{background}</div>
      ) : (
        <>
          {/* Background content (charts, decorations) */}
          <div className="absolute inset-0 pointer-events-none">{background}</div>

          {/* Content overlay */}
          <div className="relative z-10 flex flex-col h-full p-5">
            {/* Header with Icon */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {Icon && (
                  <Icon className="h-10 w-10 text-foreground/80 mb-3 origin-left transform-gpu transition-transform duration-300 ease-in-out group-hover:scale-75" />
                )}
                <h3 className="text-lg font-semibold text-foreground">{name}</h3>
                {description && (
                  <p className="mt-1 text-sm text-foreground/60">{description}</p>
                )}
              </div>
            </div>

            {/* Spacer to push CTA to bottom */}
            <div className="flex-1" />

            {/* CTA Button */}
            {href && cta && (
              <div
                className={cn(
                  'pointer-events-none absolute bottom-0 flex w-full translate-y-10 transform-gpu flex-row items-center p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100'
                )}
              >
                <Button
                  variant="ghost"
                  render={
                    <a href={href}>
                      {cta}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </a>
                  }
                  size="sm"
                  className="pointer-events-auto"
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
