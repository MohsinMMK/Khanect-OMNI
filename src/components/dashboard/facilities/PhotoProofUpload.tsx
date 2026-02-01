"use client"

import * as React from "react"
import { Camera, RefreshCw, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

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
        <div className="bg-neutral-900 rounded-2xl overflow-hidden aspect-video relative group">
            <img 
              src="https://images.unsplash.com/photo-1584634731339-252c581abfc5?w=800&q=80" 
              alt="Proof" 
              className="w-full h-full object-cover opacity-80" 
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/40 backdrop-blur-[2px]">
                <div className="bg-emerald-500 rounded-full p-4 shadow-xl">
                    <Check className="h-8 w-8 text-white" />
                </div>
                <div className="flex gap-4 mt-4">
                    <Button variant="secondary" onClick={() => setCaptured(false)}>
                        <RefreshCw className="mr-2 h-4 w-4" /> Retake
                    </Button>
                    <Button onClick={handleConfirm} className="bg-emerald-600 hover:bg-emerald-700 font-bold">
                        Confirm & Submit
                    </Button>
                </div>
            </div>
        </div>
    )
  }

  return (
    <div className="bg-neutral-900 rounded-2xl overflow-hidden aspect-video relative flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-700">
        <div className="text-center space-y-4">
             <div className="bg-neutral-800 rounded-full p-6 mx-auto inline-flex items-center justify-center mb-4">
                 <Camera className="h-10 w-10 text-neutral-400" />
             </div>
             <h3 className="text-white font-semibold text-lg">Photo Proof Required</h3>
             <p className="text-neutral-400 text-sm max-w-xs mx-auto">
                Please take a photo of the completed work to close this job.
             </p>
        </div>

        <div className="absolute bottom-6 left-0 right-0 px-6 flex items-center justify-between">
            <Button variant="ghost" className="text-white/60 hover:text-white" onClick={onCancel}>
                Cancel
            </Button>
            <motion.div whileTap={{ scale: 0.9 }}>
                <button 
                  onClick={handleSimulateCapture}
                  className="h-16 w-16 rounded-full border-4 border-white bg-white/20 flex items-center justify-center hover:bg-white/40 transition-colors"
                >
                    <div className="h-12 w-12 bg-white rounded-full" />
                </button>
            </motion.div>
            <div className="w-20" /> {/* Spacer */}
        </div>
    </div>
  )
}
