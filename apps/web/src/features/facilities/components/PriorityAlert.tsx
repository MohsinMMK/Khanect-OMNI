"use client"

import { AlertTriangle, X } from "@/components/icons/phosphor"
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
        className="relative mb-6 overflow-hidden rounded-xl bg-destructive p-1 shadow-lg shadow-destructive/20"
      >
        <div className="relative flex items-start gap-4 rounded-lg bg-destructive/85 p-4 backdrop-blur-sm text-destructive-foreground">
          <div className="rounded-full bg-destructive-foreground/20 p-2 shrink-0">
            <AlertTriangle className="h-6 w-6 text-destructive-foreground" />
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <h3 className="font-bold text-lg leading-tight mb-1">{title}</h3>
            <p className="text-destructive-foreground/90 text-sm leading-relaxed">
              {message}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="-mt-2 -mr-2 text-destructive-foreground/70 hover:text-destructive-foreground hover:bg-destructive-foreground/20"
            onClick={onDismiss}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
