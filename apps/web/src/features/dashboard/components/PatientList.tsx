'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Stethoscope, ClipboardCheck, Video, Plus, AlertCircle, Clock, CheckCircle2 } from '@/components/icons/phosphor'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { InvertedCorner } from './InvertedCorner'
import type { Patient } from './VisitDetails'

// Priority levels for minimal monochromatic design
export type PriorityLevel = 'critical' | 'high' | 'medium' | 'low'

// Enhanced patient data with priority levels
export const patients: Array<Patient & { priority: PriorityLevel }> = [
  {
    id: '1',
    name: 'Taigo Wilkinson',
    patientId: '1EG4-TE5-MK72',
    age: 38,
    gender: 'Male',
    visitType: 'Emergency Visit',
    time: '09:15 AM',
    priority: 'critical',
    conditions: ['Fever', 'Caught', 'Heart Burn'],
    lastChecked: 'Dr. Everly on 21 April 2021',
    lastCheckedLink: '#2J983KTD',
    prescription: [
      { medication: 'Paracetmol', dosage: '2 times a day', frequency: '' },
      { medication: 'Dizopam', dosage: 'Day and Night before meal', frequency: '' },
    ],
    observations: 'High fever and cough at normal hemoglobin levels.'
  },
  {
    id: '2',
    name: 'Samantha Williams',
    patientId: 'PT-1002',
    age: 45,
    gender: 'Female',
    visitType: 'Routine Check-Up',
    time: '09:15 AM',
    priority: 'low',
    conditions: ['Diabetes', 'Hypertension'],
    lastChecked: 'Dr. Smith on 18 April 2021',
    prescription: [
      { medication: 'Metformin', dosage: '500mg', frequency: 'With meals' },
    ],
    observations: 'Blood sugar levels stable. Advised dietary modifications.'
  },
  {
    id: '3',
    name: 'Amy White',
    patientId: 'PT-1003',
    age: 28,
    gender: 'Female',
    visitType: 'Video Consultation',
    time: '09:15 AM',
    priority: 'medium',
    conditions: ['Headache'],
    lastChecked: '30 mins ago',
  },
  {
    id: '4',
    name: 'Tyler Young',
    patientId: 'PT-1004',
    age: 52,
    gender: 'Male',
    visitType: 'Report',
    time: '09:45 AM',
    priority: 'high',
    conditions: ['Heart Burn'],
    prescription: [
      { medication: 'Omeprazole', dosage: '20mg', frequency: 'Before breakfast' },
    ],
  },
  {
    id: '5',
    name: 'Jessica Martinez',
    patientId: 'PT-1005',
    age: 34,
    gender: 'Female',
    visitType: 'Follow-up',
    time: '10:00 AM',
    priority: 'low',
    conditions: ['Cough', 'Fever'],
    lastChecked: 'Dr. Patel on 15 April 2021',
    observations: 'Recovering well from respiratory infection. Follow-up in 2 weeks.',
  },
  {
    id: '6',
    name: 'Marcus Johnson',
    patientId: 'PT-1006',
    age: 61,
    gender: 'Male',
    visitType: 'Emergency Visit',
    time: '10:15 AM',
    priority: 'critical',
    conditions: ['Hypertension', 'Diabetes'],
    prescription: [
      { medication: 'Amlodipine', dosage: '10mg', frequency: 'Once daily' },
      { medication: 'Insulin', dosage: '15 units', frequency: 'Before meals' },
    ],
    observations: 'Sudden spike in blood pressure. Requires immediate monitoring.',
  },
  {
    id: '7',
    name: 'Elena Rodriguez',
    patientId: 'PT-1007',
    age: 29,
    gender: 'Female',
    visitType: 'Video Consultation',
    time: '10:30 AM',
    priority: 'medium',
    conditions: ['Headache'],
    lastChecked: 'Dr. Kim on 20 April 2021',
    observations: 'Recurring migraines. Adjusting medication dosage.',
  },
  {
    id: '8',
    name: 'David Chen',
    patientId: 'PT-1008',
    age: 43,
    gender: 'Male',
    visitType: 'Routine Check-Up',
    time: '11:00 AM',
    priority: 'low',
    conditions: ['Diabetes'],
    prescription: [
      { medication: 'Metformin', dosage: '850mg', frequency: 'Twice daily' },
    ],
    observations: 'Annual check-up. All vitals within normal range.',
  },
]

// Minimal priority configuration - monochromatic
export const priorityConfig: Record<PriorityLevel, {
  label: string
  borderClass: string
  bgClass: string
  icon: typeof AlertCircle
}> = {
  critical: {
    label: 'Critical',
    borderClass: 'border-destructive',
    bgClass: 'bg-destructive/10',
    icon: AlertCircle,
  },
  high: {
    label: 'High',
    borderClass: 'border-border',
    bgClass: 'bg-muted',
    icon: Clock,
  },
  medium: {
    label: 'Medium',
    borderClass: 'border-border/70',
    bgClass: 'bg-muted/80',
    icon: Clock,
  },
  low: {
    label: 'Low',
    borderClass: 'border-border/50',
    bgClass: 'bg-card',
    icon: CheckCircle2,
  },
}

// Visit type configuration - minimal monochromatic
export const visitTypeConfig: Record<string, {
  iconBg: string
  selectedBg: string
  timeBadgeBg: string
  icon: React.ComponentType<{ className?: string }>
}> = {
  'Emergency Visit': {
    iconBg: 'bg-primary',
    selectedBg: 'bg-muted/50',
    timeBadgeBg: 'bg-muted',
    icon: Stethoscope
  },
  'Routine Check-Up': {
    iconBg: 'bg-accent',
    selectedBg: 'bg-muted/50',
    timeBadgeBg: 'bg-muted',
    icon: ClipboardCheck
  },
  'Video Consultation': {
    iconBg: 'bg-secondary-foreground',
    selectedBg: 'bg-muted/50',
    timeBadgeBg: 'bg-muted',
    icon: Video
  },
  'Report': {
    iconBg: 'bg-muted-foreground',
    selectedBg: 'bg-muted/50',
    timeBadgeBg: 'bg-muted',
    icon: Plus
  },
  'Follow-up': {
    iconBg: 'bg-secondary-foreground',
    selectedBg: 'bg-muted/50',
    timeBadgeBg: 'bg-muted',
    icon: ClipboardCheck
  },
  'Consultation': {
    iconBg: 'bg-accent',
    selectedBg: 'bg-muted/50',
    timeBadgeBg: 'bg-muted',
    icon: Stethoscope
  },
}

interface PatientListProps {
  isLoading?: boolean
  onSelectPatient?: (patient: Patient & { priority: PriorityLevel }) => void
  selectedPatientId?: string
}

export const PatientList = React.memo(function PatientList({ isLoading = false, onSelectPatient, selectedPatientId }: PatientListProps) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 p-4 bg-card rounded-2xl border border-border">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-7 w-20 rounded-full" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-2 overflow-visible">
      {patients.map((patient, index) => {
        const config = visitTypeConfig[patient.visitType] || visitTypeConfig['Consultation']
        const priority = priorityConfig[patient.priority]
        const IconComponent = config.icon
        const PriorityIcon = priority.icon
        const isSelected = selectedPatientId === patient.id

        return (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.2, ease: 'easeOut' }}
            key={patient.id}
            onClick={() => onSelectPatient?.(patient)}
            className={cn(
              'group flex items-center gap-4 p-4 pr-32 cursor-pointer transition-all duration-200 relative overflow-visible',
              isSelected
                ? `${config.selectedBg} backdrop-blur-[2px] border border-border border-r-0 rounded-2xl rounded-r-none z-10 mr-0 shadow-none`
                : `bg-card hover:bg-muted border border-border hover:border-foreground/20 rounded-2xl mr-4 z-0 shadow-none hover:shadow-none`
            )}
          >
            {/* Inverted corners for smooth tab connection */}
            {isSelected && index > 0 && (
              <InvertedCorner position="top-right" color={config.selectedBg} size={16} />
            )}
            {isSelected && index < patients.length - 1 && (
              <InvertedCorner position="bottom-right" color={config.selectedBg} size={16} />
            )}

            {/* Priority border indicator (subtle left border) */}
            {!isSelected && (
              <div className={cn(
                'absolute left-0 top-3 bottom-3 w-0.5 rounded-full',
                patient.priority === 'critical' && 'bg-destructive',
                patient.priority === 'high' && 'bg-border',
                patient.priority === 'medium' && 'bg-border/70',
                patient.priority === 'low' && 'bg-border/50',
              )} />
            )}

            {/* Avatar with Icon */}
            <div className={cn(
              'h-10 w-10 rounded-full flex items-center justify-center shrink-0',
              isSelected ? 'bg-secondary' : config.iconBg
            )}>
              <IconComponent className={cn(
                'h-4 w-4',
                isSelected ? 'text-secondary-foreground' : 'text-primary-foreground'
              )} />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className={cn("text-sm font-medium truncate", isSelected ? "text-foreground" : "text-foreground")}>
                {patient.name}
              </p>
              <p className={cn("text-xs truncate mt-1", isSelected ? "text-muted-foreground" : "text-muted-foreground")}>
                {patient.visitType}
              </p>
            </div>

            {/* Time Badge - minimal */}
            <div className={cn(
              'px-3 py-2 rounded-full text-center absolute bg-card border border-border',
              isSelected ? 'right-8' : 'right-4'
            )}>
              <span className="text-xs font-medium text-muted-foreground tracking-wide">
                {patient.time}
              </span>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
})
