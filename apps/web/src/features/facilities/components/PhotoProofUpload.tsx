"use client"

import * as React from "react"
import Image from "next/image"
import { Camera, RefreshCw, Check } from "@/components/icons/phosphor"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

interface PhotoProofUploadProps {
  onCapture: (file: File | null) => void // Mock for now, passing null usually
  onCancel: () => void
}

export function PhotoProofUpload({ onCapture, onCancel }: PhotoProofUploadProps) {
  const [captured, setCaptured] = React.useState(false)

  const handleSimulateCapture = () => {
    // Simulate camera flash/delay
    setTimeout(() => {
        setCaptured(true)
    }, 800)
  }

  const handleConfirm = () => {
    onCapture(null)
  }

  if (captured) {
    return (
        <div className="bg-card rounded-2xl overflow-hidden aspect-video relative group border border-border">
            <Image
              // Placeholder image for demo purposes - replace with actual captured photo in production
              src="https://images.unsplash.com/photo-1584634731339-252c581abfc5?w=800&q=80" 
              alt="Proof" 
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover opacity-80"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-foreground/40 backdrop-blur-[2px]">
                <div className="bg-accent rounded-full p-4 shadow-elevated">
                    <Check className="h-8 w-8 text-accent-foreground" />
                </div>
                <div className="flex gap-4 mt-4">
                    <Button variant="secondary" onClick={() => setCaptured(false)}>
                        <RefreshCw className="mr-2 h-4 w-4" /> Retake
                    </Button>
                    <Button onClick={handleConfirm} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
                        Confirm & Submit
                    </Button>
                </div>
            </div>
        </div>
    )
  }

  return (
    <div className="bg-card rounded-2xl overflow-hidden aspect-video relative flex flex-col items-center justify-center p-6 border-2 border-dashed border-border">
        <div className="text-center flex flex-col gap-4">
             <div className="bg-muted rounded-full p-6 mx-auto inline-flex items-center justify-center mb-4">
                 <Camera className="h-10 w-10 text-muted-foreground" />
             </div>
             <h3 className="text-foreground font-semibold text-lg">Photo Proof Required</h3>
             <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                Please take a photo of the completed work to close this job.
             </p>
        </div>

        <div className="absolute bottom-6 left-0 right-0 px-6 flex items-center justify-between">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hover:bg-muted" onClick={onCancel}>
                Cancel
            </Button>
            <motion.div whileTap={{ scale: 0.9 }}>
                <button 
                  type="button"
                  onClick={handleSimulateCapture}
                  className="h-16 w-16 rounded-full border-4 border-border bg-muted/70 flex items-center justify-center hover:bg-muted transition-colors"
                >
                    <div className="h-12 w-12 bg-card rounded-full border border-border" />
                </button>
            </motion.div>
            <div className="w-20" /> {/* Spacer */}
        </div>
    </div>
  )
}
