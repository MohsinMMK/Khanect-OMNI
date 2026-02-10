'use client'

import { useRef, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import gsap from 'gsap'

export type Patient = {
  id: string
  name: string
  avatar?: string
  patientId: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  visitType: string
  time: string
  conditions: string[]
  lastChecked?: string
  lastCheckedLink?: string
  prescription?: {
    medication: string
    dosage: string
    frequency: string
  }[]
  observations?: string
}

interface VisitDetailsProps {
  patient: Patient | null
  visitTypeColor?: string  // e.g., 'bg-accent-pink/30'
}

// Pastel colors for condition badges
const conditionColors: Record<string, string> = {
  'Fever': 'bg-accent-pink/40 text-foreground border-0',
  'Caught': 'bg-[#E8D5F0] text-foreground border-0',
  'Cough': 'bg-[#E8D5F0] text-foreground border-0',
  'Heart Burn': 'bg-accent-pink/40 text-foreground border-0',
  'Headache': 'bg-accent-green/40 text-foreground border-0',
  'Diabetes': 'bg-accent-sage/40 text-foreground border-0',
  'Hypertension': 'bg-accent-pink/40 text-foreground border-0',
}

export function VisitDetails({ patient, visitTypeColor }: VisitDetailsProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const prevPatientId = useRef<string | null>(null)

  useEffect(() => {
    if (!patient || !containerRef.current || !contentRef.current) return
    
    // Only animate if patient changed
    if (prevPatientId.current === patient.id) return
    prevPatientId.current = patient.id

    const ctx = gsap.context(() => {
      // Get all animatable children
      const header = contentRef.current?.querySelector('.patient-header')
      const badges = contentRef.current?.querySelectorAll('.condition-badge')
      const infoRows = contentRef.current?.querySelectorAll('.info-row')

      // Simpler, less distracting animation - just fade content in
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out', duration: 0.25 }
      })

      // Subtle fade for container
      tl.fromTo(
        containerRef.current,
        { opacity: 0.8 },
        { opacity: 1, duration: 0.2 }
      )

      // Fade header
      if (header) {
        tl.fromTo(
          header,
          { opacity: 0 },
          { opacity: 1, duration: 0.2 },
          '-=0.15'
        )
      }

      // Fade badges with quick stagger
      if (badges && badges.length > 0) {
        tl.fromTo(
          badges,
          { opacity: 0 },
          { opacity: 1, stagger: 0.03, duration: 0.15 },
          '-=0.1'
        )
      }

      // Fade info rows with quick stagger
      if (infoRows && infoRows.length > 0) {
        tl.fromTo(
          infoRows,
          { opacity: 0 },
          { opacity: 1, stagger: 0.05, duration: 0.2 },
          '-=0.05'
        )
      }
    }, containerRef)

    return () => ctx.revert()
  }, [patient])

  if (!patient) {
    return (
      <div className={`h-full ${visitTypeColor || 'bg-accent-pink/30'} rounded-r-2xl rounded-l-none flex items-center justify-center min-h-[280px]`}>
        <p className="text-muted-foreground text-sm">Select a patient to view details</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`h-full ${visitTypeColor || 'bg-accent-pink/30'} rounded-r-2xl rounded-l-none p-5 space-y-4`}
    >
      <div ref={contentRef}>
        {/* Patient Header - Name + ID */}
        <div className="patient-header flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-foreground text-lg">{patient.name}</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              {patient.gender} - {patient.age} Years 5 Months
            </p>
          </div>
          <span className="text-sm text-foreground font-medium bg-white px-4 py-1.5 rounded-full">
            {patient.patientId}
          </span>
        </div>

        {/* Condition Badges */}
        <div className="flex flex-wrap gap-2 mt-4">
          {patient.conditions.map((condition) => (
            <Badge
              key={condition}
              variant="secondary"
              className={`condition-badge ${conditionColors[condition] || 'bg-muted text-foreground'}`}
            >
              {condition}
            </Badge>
          ))}
        </div>

        {/* Info Rows */}
        <div className="space-y-3 pt-4">
          {/* Last Checked */}
          {patient.lastChecked && (
            <div className="info-row flex items-start gap-4">
              <span className="text-sm text-muted-foreground w-28 shrink-0">Last Checked</span>
              <div className="text-sm text-foreground">
                {patient.lastChecked}
                {patient.lastCheckedLink && (
                  <>
                    <br />
                    Prescription{' '}
                    <a href="#" className="text-accent-pink font-medium hover:underline">
                      {patient.lastCheckedLink}
                    </a>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Observation */}
          {patient.observations && (
            <div className="info-row flex items-start gap-4">
              <span className="text-sm text-muted-foreground w-28 shrink-0">Observation</span>
              <p className="text-sm text-foreground">{patient.observations}</p>
            </div>
          )}

          {/* Prescription */}
          {patient.prescription && patient.prescription.length > 0 && (
            <div className="info-row flex items-start gap-4">
              <span className="text-sm text-muted-foreground w-28 shrink-0">Prescription</span>
              <div className="text-sm text-foreground">
                {patient.prescription.map((rx, idx) => (
                  <p key={idx}>
                    {rx.medication} - {rx.dosage}{rx.frequency && ` ${rx.frequency}`}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
        </div>

        {/* View Full Profile Link */}
        <div className="pt-2 mt-auto">
          <a
             href={`/patients/${patient.id}`}
             className="flex items-center justify-center w-full py-2.5 text-sm font-medium text-foreground bg-white/50 hover:bg-white/80 rounded-xl transition-colors"
          >
            View Full Profile
          </a>
        </div>
      </div>

  )
}
