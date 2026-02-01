"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  MapPin, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Camera,
  ArrowRight,
  MoreVertical
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface JobCardProps {
  id: string
  location: string
  task: string
  priority: "critical" | "high" | "normal" | "low"
  status: "pending" | "in_progress" | "completed"
  timeAgo: string
  onComplete?: () => void
  onStart?: () => void
}

export function JobCard({ 
  id, 
  location, 
  task, 
  priority, 
  status, 
  timeAgo,
  onComplete,
  onStart 
}: JobCardProps) {
  const [isExpanded, setIsExpanded] = React.useState(false)

  const priorityColor = {
    critical: "bg-red-500 text-white border-red-600",
    high: "bg-orange-500 text-white border-orange-600",
    normal: "bg-blue-500 text-white border-blue-600",
    low: "bg-slate-500 text-white border-slate-600",
  }

  const statusColor = {
    pending: "bg-slate-100 text-slate-600",
    in_progress: "bg-amber-100 text-amber-700 border-amber-200",
    completed: "bg-emerald-100 text-emerald-700",
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.2 }}
    >
      <Card 
        className={cn(
          "overflow-hidden border-2 transition-colors relative cursor-pointer group",
          status === 'in_progress' ? "border-emerald-500/50 shadow-lg shadow-emerald-500/10" : "border-transparent shadow-sm hover:shadow-md",
          "bg-white"
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Progress Bar for In Progress */}
        {status === 'in_progress' && (
          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-100">
             <motion.div 
               className="h-full bg-emerald-500"
               initial={{ width: "0%" }}
               animate={{ width: "60%" }}
               transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", repeatType: "reverse" }}
             />
          </div>
        )}

        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 mb-1">
                 <Badge variant="outline" className={cn("font-bold uppercase tracking-wider text-[10px]", priorityColor[priority])}>
                    {priority}
                 </Badge>
                 <span className="text-xs text-neutral-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {timeAgo}
                 </span>
              </div>
              <h3 className="text-2xl font-bold text-neutral-900 leading-tight">
                {location}
              </h3>
              <p className="text-lg text-neutral-600 font-medium">
                {task}
              </p>
            </div>
            
            <Button variant="ghost" size="icon" className="text-neutral-300">
               <MoreVertical className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex gap-3 mt-2">
            {status === 'pending' && (
               <Button 
                size="lg" 
                className="w-full h-14 text-lg font-bold bg-neutral-900 hover:bg-neutral-800 shadow-xl shadow-neutral-900/10 transition-all active:scale-95"
                onClick={(e) => {
                  e.stopPropagation()
                  onStart?.()
                }}
               >
                 START JOB
                 <ArrowRight className="ml-2 h-5 w-5" />
               </Button>
            )}

            {status === 'in_progress' && (
              <div className="flex gap-2 w-full">
                <Button 
                  size="lg" 
                  variant="outline"
                  className="h-14 flex-1 border-neutral-200 text-neutral-500 hover:bg-neutral-50"
                  onClick={(e) => e.stopPropagation()}
                >
                  <AlertCircle className="mr-2 h-5 w-5" />
                  Issue
                </Button>
                <Button 
                  size="lg" 
                  className="h-14 flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-lg shadow-xl shadow-emerald-600/20 active:scale-95 transition-all"
                  onClick={(e) => {
                    e.stopPropagation()
                    onComplete?.()
                  }}
                >
                  <CheckCircle2 className="mr-2 h-6 w-6" />
                  COMPLETE
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Expanded Details */}
        <AnimatePresence>
            {isExpanded && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-5 pb-5 bg-neutral-50/50 pt-2"
                >
                  <div className="grid grid-cols-2 gap-4 text-sm text-neutral-500 pt-4 border-t border-neutral-100">
                     <div>
                        <span className="block text-xs uppercase font-bold text-neutral-400 mb-1">Reported By</span>
                        Dr. Smith (ER)
                     </div>
                     <div>
                        <span className="block text-xs uppercase font-bold text-neutral-400 mb-1">Category</span>
                        Sanitation / Spill
                     </div>
                     <div className="col-span-2">
                        <span className="block text-xs uppercase font-bold text-neutral-400 mb-1">Notes</span>
                        "Large coffee spill near nurses station. Slippery."
                     </div>
                  </div>
                </motion.div>
            )}
        </AnimatePresence>
      </Card>
    </motion.div>
  )
}
