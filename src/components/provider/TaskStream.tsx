'use client'

import { useState } from 'react'
import { 
  Pill, 
  Heart, 
  FileText, 
  Check,
  ChevronRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export interface TaskItem {
  id: string
  type: 'medication' | 'vitals' | 'documentation' | 'other'
  title: string
  patientName: string
  priority: 'critical' | 'high' | 'normal'
  dueTime?: string
  completed?: boolean
}

interface TaskStreamProps {
  tasks: TaskItem[]
  onComplete?: (taskId: string) => void
  onViewAll?: () => void
  isLoading?: boolean
}

const taskTypeIcons = {
  medication: Pill,
  vitals: Heart,
  documentation: FileText,
  other: FileText,
}

const priorityStyles = {
  critical: {
    bg: 'bg-red-50',
    border: 'border-l-red-500',
    badge: 'bg-red-100 text-red-700',
  },
  high: {
    bg: 'bg-amber-50',
    border: 'border-l-amber-500',
    badge: 'bg-amber-100 text-amber-700',
  },
  normal: {
    bg: 'bg-white',
    border: 'border-l-gray-300',
    badge: 'bg-gray-100 text-gray-700',
  },
}

export function TaskStream({ tasks, onComplete, onViewAll, isLoading = false }: TaskStreamProps) {
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set())

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
              <Skeleton className="h-5 w-5 rounded" />
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  const handleToggleComplete = (taskId: string) => {
    const newCompleted = new Set(completedTasks)
    if (newCompleted.has(taskId)) {
      newCompleted.delete(taskId)
    } else {
      newCompleted.add(taskId)
    }
    setCompletedTasks(newCompleted)
    onComplete?.(taskId)
  }

  // Sort by priority (critical first, then high, then normal)
  const sortedTasks = [...tasks].sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, normal: 2 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })

  const pendingCount = tasks.filter(t => !completedTasks.has(t.id) && !t.completed).length

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            Pending Tasks
            {pendingCount > 0 && (
              <span className="px-2 py-0.5 text-xs bg-accent-pink rounded-full">
                {pendingCount}
              </span>
            )}
          </CardTitle>
          {onViewAll && (
            <button 
              onClick={onViewAll}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-0.5 transition-colors"
            >
              View All
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {sortedTasks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No pending tasks
          </p>
        ) : (
          <AnimatePresence>
            {sortedTasks.map((task, index) => {
              const Icon = taskTypeIcons[task.type]
              const styles = priorityStyles[task.priority]
              const isCompleted = completedTasks.has(task.id) || task.completed

              return (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  key={task.id}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-lg border-l-4 transition-all',
                     // Hover scale effect
                    'hover:scale-[1.01] hover:shadow-sm cursor-pointer',
                    styles.bg,
                    styles.border,
                    isCompleted && 'opacity-50'
                  )}
                >
                  {/* Complete Checkbox */}
                  <button
                    onClick={() => handleToggleComplete(task.id)}
                    className={cn(
                      'flex-shrink-0 h-5 w-5 rounded border-2 flex items-center justify-center transition-colors',
                      isCompleted 
                        ? 'bg-accent-sage border-accent-sage' 
                        : 'border-muted-foreground/30 hover:border-accent-sage'
                    )}
                  >
                    {isCompleted && <Check className="h-3 w-3 text-white" />}
                  </button>

                  {/* Task Icon */}
                  <div className={cn(
                    'flex-shrink-0 h-8 w-8 rounded-lg flex items-center justify-center',
                    task.type === 'medication' && 'bg-accent-pink/20',
                    task.type === 'vitals' && 'bg-red-100',
                    task.type === 'documentation' && 'bg-accent-yellow/20',
                    task.type === 'other' && 'bg-gray-100'
                  )}>
                    <Icon className="h-4 w-4 text-foreground/70" />
                  </div>

                  {/* Task Info */}
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      'text-sm font-medium truncate',
                      isCompleted && 'line-through'
                    )}>
                      {task.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {task.patientName}
                      {task.dueTime && ` • Due ${task.dueTime}`}
                    </p>
                  </div>

                  {/* Priority Badge */}
                  {task.priority !== 'normal' && (
                    <span className={cn(
                      'flex-shrink-0 px-2 py-0.5 text-[10px] font-medium rounded uppercase',
                      styles.badge
                    )}>
                      {task.priority}
                    </span>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  )
}
