"use client"

import { AlertTriangle, X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"

interface PriorityAlertProps {
  title: string
  message: string
  onDismiss: () => void
}

export function PriorityAlert({ title, message, onDismiss }: PriorityAlertProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, height: 0, marginBottom: 0 }}
        className="relative overflow-hidden rounded-xl bg-gradient-to-r from-red-500 to-red-600 p-1 shadow-lg shadow-red-500/20 mb-6"
      >
        <div className="relative flex items-start gap-4 rounded-lg bg-white/10 p-4 backdrop-blur-sm text-white">
          <div className="rounded-full bg-white/20 p-2 shrink-0">
            <AlertTriangle className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <h3 className="font-bold text-lg leading-tight mb-1">{title}</h3>
            <p className="text-red-50 text-sm leading-relaxed opacity-90">
              {message}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-white/70 hover:text-white hover:bg-white/20 -mt-2 -mr-2"
            onClick={onDismiss}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
