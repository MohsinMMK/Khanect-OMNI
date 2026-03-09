'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  MoreHorizontal,
  Ambulance,
  FlaskConical,
  Users,
  Video,
  Stethoscope,
  BookOpen,
  ClipboardList,
  Paperclip,
} from '@/components/icons/phosphor'
import { ScheduleEvent, EventType, eventColorConfig } from './scheduleTypes'

const iconMap: Record<EventType, React.ComponentType<{ className?: string }>> = {
  emergency: Ambulance,
  diagnostic: FlaskConical,
  planning: Users,
  online: Video,
  followup: Stethoscope,
  education: BookOpen,
  results: ClipboardList,
  interns: Users,
  article: BookOpen,
}

interface ScheduleEventCardProps {
  event: ScheduleEvent
  index: number
  cardHeight?: number
  isSelected?: boolean
  onSelect?: (event: ScheduleEvent) => void
  onOpenActions?: (event: ScheduleEvent) => void
  onJoin?: (event: ScheduleEvent) => void
}

export function ScheduleEventCard({
  event,
  index,
  cardHeight,
  isSelected = false,
  onSelect,
  onOpenActions,
  onJoin,
}: ScheduleEventCardProps) {
  const colorConfig = eventColorConfig[event.color]
  const IconComponent = iconMap[event.type]
  const isInverse = event.color === 'inverse'
  // Hide secondary content on small cards
  const isCompact = cardHeight !== undefined && cardHeight < 90
  const isTiny = cardHeight !== undefined && cardHeight < 65

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'h-full rounded-xl p-3 overflow-hidden group cursor-pointer transition-shadow flex flex-col',
        'hover:shadow-md hover:z-10 relative',
        isSelected ? 'ring-2 ring-ring ring-offset-2 ring-offset-background' : '',
        colorConfig.cardBg,
        colorConfig.textClass
      )}
      onClick={() => onSelect?.(event)}
    >
      {/* Row 1: Icon + Title + 3-dot menu */}
      <div className="flex items-start gap-2">
        <div className={cn(
          'h-7 w-7 rounded-full flex items-center justify-center shrink-0',
          colorConfig.iconBg
        )}>
          <IconComponent className={cn('h-3 w-3', isInverse ? 'text-sidebar-foreground' : 'text-foreground/70')} />
        </div>

        <div className="flex-1 min-w-0">
          <p className={cn('text-[13px] font-semibold leading-tight line-clamp-3', isInverse ? 'text-sidebar-foreground' : 'text-foreground')}>
            {event.title}
          </p>
          {event.location && (
            <p className={cn('text-[11px] leading-tight line-clamp-3 mt-1', isInverse ? 'text-sidebar-foreground/60' : 'text-muted-foreground')}>
              {event.location}
            </p>
          )}
        </div>

        <button
          type="button"
          className={cn(
            'opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded',
            isInverse ? 'hover:bg-sidebar-foreground/10' : 'hover:bg-foreground/5'
          )}
          onClick={(eventClick) => {
            eventClick.stopPropagation()
            onOpenActions?.(event)
          }}
          aria-label="Open event actions"
        >
          <MoreHorizontal className={cn('h-4 w-4', isInverse ? 'text-sidebar-foreground/60' : 'text-muted-foreground')} />
        </button>
      </div>

      {/* Row 2: Time range */}
      {!isTiny && (
        <p className={cn('text-[11px] mt-2', isInverse ? 'text-sidebar-foreground/50' : 'text-muted-foreground')}>
          {event.startTime} - {event.endTime}
        </p>
      )}

      {/* Row 3: Participant avatars */}
      {!isCompact && event.participants && event.participants.length > 0 && (
        <div className="flex items-center mt-2">
          <div className="flex -space-x-2">
            {event.participants.slice(0, 4).map((p, idx) => (
              <Avatar key={idx} className="h-6 w-6 border-2 border-card">
                <AvatarImage src={p.avatar} />
                <AvatarFallback className={cn('text-[8px] font-medium', p.color)}>
                  {p.initials}
                </AvatarFallback>
              </Avatar>
            ))}
            {event.participants.length > 4 && (
              <div className={cn(
                'h-6 w-6 rounded-full border-2 flex items-center justify-center text-[9px] font-medium',
                isInverse
                  ? 'bg-sidebar-foreground/20 border-sidebar-foreground/30 text-sidebar-foreground'
                  : 'bg-card border-border text-muted-foreground'
              )}>
                +{event.participants.length - 4}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Row 4: Join button */}
      {!isCompact && event.joinable && (
        <button
          type="button"
          className={cn(
            'mt-2 self-start rounded-full bg-accent px-3 py-1 text-[10px] font-medium text-accent-foreground transition-colors hover:bg-accent/80'
          )}
          onClick={(eventClick) => {
            eventClick.stopPropagation()
            onJoin?.(event)
          }}
        >
          Join
        </button>
      )}

      {/* Row 5: Attachment link */}
      {!isCompact && event.attachment && (
        <div className={cn('flex items-center gap-1 mt-2', isInverse ? 'text-sidebar-foreground/60' : 'text-muted-foreground')}>
          <Paperclip className="h-3 w-3 shrink-0" />
          <span className="text-[10px] underline truncate">{event.attachment}</span>
        </div>
      )}

      {/* Row 6: Tags */}
      {!isCompact && event.tags && event.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {event.tags.map((tag) => (
            <span
              key={tag}
              className={cn(
                'text-[9px] px-2 py-1 rounded-full font-medium',
                colorConfig.tagBg,
                colorConfig.tagText
              )}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Row 7: Image fills remaining space */}
      {!isCompact && event.image && (
        <div className="relative mt-2 min-h-0 flex-1 overflow-hidden rounded-lg">
          <Image
            src={event.image}
            alt={event.title}
            fill
            className="rounded-lg object-cover"
            sizes="(max-width: 768px) 100vw, 320px"
          />
        </div>
      )}

      {/* Row 8: Status badge */}
      {!isCompact && event.badge && (
        <span className={cn(
          'mt-2 text-[9px] px-2 py-1 rounded-full font-medium self-start',
          'bg-secondary text-secondary-foreground'
        )}>
          {event.badge}
        </span>
      )}
    </motion.div>
  )
}


