'use client'

import { useRef, useEffect, memo } from 'react'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Clock, CheckCircle2, Calendar, Pill, Stethoscope } from '@/components/icons/phosphor'
import { cn } from '@/lib/utils'
import type { PriorityLevel } from './PatientList'

export type Patient = {
  id: string
  name: string
  avatar?: string
  patientId: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  visitType: string
  time: string
  priority?: PriorityLevel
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
  selectedIndex?: number
  totalPatients?: number
  profileHref?: string
}

// Minimal priority configuration
const priorityConfig: Record<PriorityLevel, {
  label: string
  className: string
  icon: typeof AlertCircle
}> = {
  critical: {
    label: 'Critical',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
    icon: AlertCircle,
  },
  high: {
    label: 'High Priority',
    className: 'bg-muted text-foreground/80 border-border',
    icon: Clock,
  },
  medium: {
    label: 'Medium',
    className: 'bg-muted text-foreground/80 border-border',
    icon: Clock,
  },
  low: {
    label: 'Low Priority',
    className: 'bg-card text-muted-foreground border-border',
    icon: CheckCircle2,
  },
}

export const VisitDetails = memo(function VisitDetails({
  patient,
  selectedIndex = -1,
  totalPatients = 0,
  profileHref,
}: VisitDetailsProps) {
  const isFirst = selectedIndex === 0
  const isLast = selectedIndex === totalPatients - 1
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const prevPatientId = useRef<string | null>(null)

  useEffect(() => {
    if (!patient || !containerRef.current || !contentRef.current) return

    if (prevPatientId.current === patient.id) return
    prevPatientId.current = patient.id

    let ctx: { revert: () => void } | null = null

    import('gsap').then(({ default: gsap }) => {
      if (!containerRef.current || !contentRef.current) return

      ctx = gsap.context(() => {
        const header = contentRef.current?.querySelector('.patient-header')
        const badges = contentRef.current?.querySelectorAll('.condition-badge')
        const infoRows = contentRef.current?.querySelectorAll('.info-row')
        const priorityBadge = contentRef.current?.querySelector('.priority-badge')

        const tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.2 } })

        tl.fromTo(containerRef.current, { opacity: 0.8 }, { opacity: 1 })

        if (priorityBadge) {
          tl.fromTo(priorityBadge, { opacity: 0, y: -5 }, { opacity: 1, y: 0 }, '-=0.1')
        }

        if (header) {
          tl.fromTo(header, { opacity: 0 }, { opacity: 1 }, '-=0.1')
        }

        if (badges && badges.length > 0) {
          tl.fromTo(badges, { opacity: 0 }, { opacity: 1, stagger: 0.03 }, '-=0.1')
        }

        if (infoRows && infoRows.length > 0) {
          tl.fromTo(infoRows, { opacity: 0, x: -5 }, { opacity: 1, x: 0, stagger: 0.05 }, '-=0.1')
        }
      }, containerRef)
    })

    return () => { ctx?.revert() }
  }, [patient])

  if (!patient) {
    return (
      <div className="h-full rounded-3xl flex items-center justify-center bg-card border border-border overflow-hidden">
        <div className="text-center">
          <div className="h-14 w-14 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center border border-border">
            <Stethoscope className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm">Select a patient to view details</p>
        </div>
      </div>
    )
  }

  const priority = patient.priority ? priorityConfig[patient.priority] : null
  const PriorityIcon = priority?.icon
  const resolvedProfileHref = profileHref ?? `/patients/${patient.id}`

  return (
    <div
      ref={containerRef}
      className={cn(
        "h-full p-6 flex flex-col gap-5 bg-muted/50 backdrop-blur-[2px] border-border border-y border-r rounded-r-3xl overflow-hidden shadow-none",
        isFirst ? "rounded-tl-none border-t-0" : "rounded-tl-2xl",
        isLast ? "rounded-bl-none border-b-0" : "rounded-bl-2xl",
      )}
    >
      <div ref={contentRef} className="h-full flex flex-col">
        {/* Priority Badge */}
        {priority && (
          <div className="priority-badge flex items-center gap-2 mb-4">
            <div className={cn('flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border', priority.className)}>
              {PriorityIcon && <PriorityIcon className="h-3 w-3" />}
              {priority.label}
            </div>
          </div>
        )}

        {/* Patient Header */}
        <div className="patient-header flex items-start justify-between mb-2">
          <div>
            <h3 className="font-semibold text-foreground text-lg">{patient.name}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {patient.gender} · {patient.age} years
            </p>
          </div>
          <span className="text-sm font-medium text-foreground/80 bg-muted px-3 py-2 rounded-full border border-border">
            {patient.patientId}
          </span>
        </div>

        {/* Condition Badges */}
        <div className="flex flex-wrap gap-2 mt-3">
          {patient.conditions.map((condition) => (
            <Badge
              key={condition}
              variant="secondary"
              className="condition-badge px-3 py-1 text-xs font-medium border rounded-full bg-muted text-foreground border-border"
            >
              {condition}
            </Badge>
          ))}
        </div>

        {/* Divider */}
        <div className="h-px bg-border my-5" />

        {/* Info Rows */}
        <div className="flex flex-col gap-4 flex-1">
          {patient.lastChecked && (
            <div className="info-row flex items-start gap-4">
              <div className="flex items-center gap-2 w-28 shrink-0">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Last Checked</span>
              </div>
              <div className="text-sm text-foreground flex-1">
                {patient.lastChecked}
                {patient.lastCheckedLink && (
                  <span className="block mt-1 text-muted-foreground">
                    Prescription{' '}
                    <a href="#" className="text-foreground font-medium hover:underline inline-flex items-center gap-1">
                      {patient.lastCheckedLink}
                    </a>
                  </span>
                )}
              </div>
            </div>
          )}

          {patient.observations && (
            <div className="info-row flex items-start gap-4">
              <div className="flex items-center gap-2 w-28 shrink-0">
                <Stethoscope className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Observation</span>
              </div>
              <p className="text-sm text-foreground flex-1 leading-relaxed">{patient.observations}</p>
            </div>
          )}

          {patient.prescription && patient.prescription.length > 0 && (
            <div className="info-row flex items-start gap-4">
              <div className="flex items-center gap-2 w-28 shrink-0">
                <Pill className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Prescription</span>
              </div>
              <div className="text-sm text-foreground flex-1 flex flex-col gap-2">
                {patient.prescription.map((rx, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-muted-foreground" />
                    <span className="font-medium">{rx.medication}</span>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-muted-foreground">{rx.dosage}</span>
                    {rx.frequency && (
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full border border-border">
                        {rx.frequency}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* View Full Profile Link */}
        <div className="pt-4 mt-auto">
          <a
            href={resolvedProfileHref}
            className="flex items-center justify-center w-full py-2 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 border border-border rounded-lg transition-colors"
          >
            View Full Profile
          </a>
        </div>
      </div>
    </div>
  )
})
