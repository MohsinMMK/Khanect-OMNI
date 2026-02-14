'use client'

import { useRef, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Clock, CheckCircle2, Calendar, FileText, Pill, Stethoscope } from 'lucide-react'
import gsap from 'gsap'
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
  visitTypeColor?: string
  selectedIndex?: number
  totalPatients?: number
}

// Minimal priority configuration
const priorityConfig: Record<PriorityLevel, {
  label: string
  className: string
  icon: typeof AlertCircle
}> = {
  critical: {
    label: 'Critical',
    className: 'bg-destructive/20 text-destructive border-destructive/30',
    icon: AlertCircle,
  },
  high: {
    label: 'High Priority',
    className: 'bg-sidebar-foreground/10 text-sidebar-foreground/80 border-sidebar-foreground/20',
    icon: Clock,
  },
  medium: {
    label: 'Medium',
    className: 'bg-sidebar-foreground/10 text-sidebar-foreground/80 border-sidebar-foreground/20',
    icon: Clock,
  },
  low: {
    label: 'Low Priority',
    className: 'bg-sidebar-foreground/10 text-sidebar-foreground/70 border-sidebar-foreground/20',
    icon: CheckCircle2,
  },
}

export function VisitDetails({ patient, visitTypeColor, selectedIndex = -1, totalPatients = 0 }: VisitDetailsProps) {
  const isFirst = selectedIndex === 0
  const isLast = selectedIndex === totalPatients - 1
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const prevPatientId = useRef<string | null>(null)

  useEffect(() => {
    if (!patient || !containerRef.current || !contentRef.current) return
    
    if (prevPatientId.current === patient.id) return
    prevPatientId.current = patient.id

    const ctx = gsap.context(() => {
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

    return () => ctx.revert()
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

  return (
    <div
      ref={containerRef}
      className={cn(
        "h-full p-6 space-y-5 bg-sidebar/80 backdrop-blur-xl border-y border-r border-sidebar-border/70 rounded-r-3xl overflow-hidden",
        isFirst ? "rounded-tl-none" : "rounded-tl-2xl",
        isLast ? "rounded-bl-none" : "rounded-bl-2xl",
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
            <h3 className="font-semibold text-sidebar-foreground text-lg">{patient.name}</h3>
            <p className="text-sm text-sidebar-foreground/70 mt-1">
              {patient.gender} · {patient.age} years
            </p>
          </div>
          <span className="text-sm font-medium text-sidebar-foreground/80 bg-sidebar-foreground/10 px-3 py-2 rounded-full border border-sidebar-foreground/20">
            {patient.patientId}
          </span>
        </div>

        {/* Condition Badges */}
        <div className="flex flex-wrap gap-2 mt-3">
          {patient.conditions.map((condition) => (
            <Badge
              key={condition}
              variant="secondary"
              className="condition-badge px-3 py-1 text-xs font-medium border rounded-full bg-sidebar-foreground/10 text-sidebar-foreground border-sidebar-foreground/20"
            >
              {condition}
            </Badge>
          ))}
        </div>

        {/* Divider */}
        <div className="h-px bg-sidebar-foreground/15 my-5" />

        {/* Info Rows */}
        <div className="space-y-4 flex-1">
          {patient.lastChecked && (
            <div className="info-row flex items-start gap-4">
              <div className="flex items-center gap-2 w-28 shrink-0">
                <Calendar className="h-4 w-4 text-sidebar-foreground/60" />
                <span className="text-sm text-sidebar-foreground/70">Last Checked</span>
              </div>
              <div className="text-sm text-sidebar-foreground flex-1">
                {patient.lastChecked}
                {patient.lastCheckedLink && (
                  <span className="block mt-1 text-sidebar-foreground/70">
                    Prescription{' '}
                    <a href="#" className="text-sidebar-foreground font-medium hover:underline inline-flex items-center gap-1">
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
                <Stethoscope className="h-4 w-4 text-sidebar-foreground/70" />
                <span className="text-sm text-sidebar-foreground/70">Observation</span>
              </div>
              <p className="text-sm text-sidebar-foreground flex-1 leading-relaxed">{patient.observations}</p>
            </div>
          )}

          {patient.prescription && patient.prescription.length > 0 && (
            <div className="info-row flex items-start gap-4">
              <div className="flex items-center gap-2 w-28 shrink-0">
                <Pill className="h-4 w-4 text-sidebar-foreground/70" />
                <span className="text-sm text-sidebar-foreground/70">Prescription</span>
              </div>
              <div className="text-sm text-sidebar-foreground flex-1 space-y-2">
                {patient.prescription.map((rx, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-sidebar-foreground/70" />
                    <span className="font-medium">{rx.medication}</span>
                    <span className="text-sidebar-foreground/70">·</span>
                    <span className="text-sidebar-foreground/70">{rx.dosage}</span>
                    {rx.frequency && (
                      <span className="text-xs text-sidebar-foreground/70 bg-sidebar-foreground/10 px-2 py-1 rounded-full border border-sidebar-foreground/20">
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
            href={`/patients/${patient.id}`}
            className="flex items-center justify-center w-full py-2 text-sm font-medium text-sidebar-foreground bg-sidebar-foreground/10 hover:bg-sidebar-foreground/20 border border-sidebar-foreground/20 rounded-lg transition-colors"
          >
            View Full Profile
          </a>
        </div>
      </div>
    </div>
  )
}
