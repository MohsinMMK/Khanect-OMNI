'use client'

import { useState, useCallback, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from '@/components/icons/phosphor'
import { PatientCard, PatientData } from './PatientCard'
import { cn } from '@/lib/utils'

interface PatientCardStackProps {
  patients: PatientData[]
  onPatientChange?: (patient: PatientData, index: number) => void
}

export function PatientCardStack({ patients, onPatientChange }: PatientCardStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const goToNext = useCallback(() => {
    const newIndex = (currentIndex + 1) % patients.length
    setCurrentIndex(newIndex)
    onPatientChange?.(patients[newIndex], newIndex)
  }, [currentIndex, patients, onPatientChange])

  const goToPrevious = useCallback(() => {
    const newIndex = currentIndex === 0 ? patients.length - 1 : currentIndex - 1
    setCurrentIndex(newIndex)
    onPatientChange?.(patients[newIndex], newIndex)
  }, [currentIndex, patients, onPatientChange])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        goToNext()
      } else if (e.key === 'ArrowLeft') {
        goToPrevious()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goToNext, goToPrevious])

  if (patients.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed bg-muted/60">
        <p className="text-muted-foreground">No patients assigned</p>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Navigation Buttons */}
      <button
        onClick={goToPrevious}
        className="absolute left-0 top-1/2 z-10 -translate-x-4 -translate-y-1/2 rounded-full border border-border bg-card p-2 text-foreground shadow-sm transition-colors hover:bg-muted"
        aria-label="Previous patient"
      >
        <ChevronLeft className="h-5 w-5 text-muted-foreground" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-0 top-1/2 z-10 translate-x-4 -translate-y-1/2 rounded-full border border-border bg-card p-2 text-foreground shadow-sm transition-colors hover:bg-muted"
        aria-label="Next patient"
      >
        <ChevronRight className="h-5 w-5 text-muted-foreground" />
      </button>

      {/* Card Stack */}
      <div className="relative mx-8">
        {patients.map((patient, index) => {
          const offset = index - currentIndex
          const isVisible = Math.abs(offset) <= 2

          if (!isVisible) return null

          return (
            <div
              key={patient.id}
              className={cn(
                'transition-all duration-300 ease-out',
                offset === 0 ? 'relative z-30' : 'absolute inset-0',
                offset === 1 && 'translate-x-3 translate-y-2 scale-[0.97] opacity-60 z-20',
                offset === -1 && '-translate-x-3 translate-y-2 scale-[0.97] opacity-60 z-20',
                offset === 2 && 'translate-x-6 translate-y-4 scale-[0.94] opacity-30 z-10',
                offset === -2 && '-translate-x-6 translate-y-4 scale-[0.94] opacity-30 z-10',
                Math.abs(offset) > 2 && 'opacity-0',
              )}
            >
              <PatientCard patient={patient} isActive={offset === 0} />
            </div>
          )
        })}
      </div>

      {/* Pagination Dots */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {patients.map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setCurrentIndex(index)
              onPatientChange?.(patients[index], index)
            }}
            className={cn(
              'h-2 rounded-full transition-all',
              index === currentIndex
                ? 'w-6 bg-chart-3'
                : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50',
            )}
            aria-label={`Go to patient ${index + 1}`}
          />
        ))}
      </div>

      {/* Patient Counter */}
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Patient {currentIndex + 1} of {patients.length}
      </p>

      {/* Keyboard Hint */}
      <p className="mt-1 text-center text-[10px] text-muted-foreground/60">
        Use left and right arrow keys to navigate
      </p>
    </div>
  )
}
