'use client'

import { motion } from 'framer-motion'
import { Stethoscope, ClipboardCheck, Video, Plus } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { InvertedCorner } from './InvertedCorner'
import type { Patient } from './VisitDetails'

// Placeholder patient data with extended info for VisitDetails
export const patients: Patient[] = [
  {
    id: '1',
    name: 'Taigo Wilkinson',
    patientId: '1EG4-TE5-MK72',
    age: 38,
    gender: 'Male',
    visitType: 'Emergency Visit',
    time: '09:15 AM',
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
    conditions: ['Heart Burn'],
    prescription: [
      { medication: 'Omeprazole', dosage: '20mg', frequency: 'Before breakfast' },
    ],
  },
]

// Avatar colors and icons based on visit type
export const visitTypeConfig: Record<string, {
  iconBg: string;        // Icon circle background
  selectedBg: string;    // Selected card background
  timeBadgeBg: string;   // Time badge background (60% opacity)
  icon: React.ComponentType<{ className?: string }>;
}> = {
  'Emergency Visit': {
    iconBg: 'bg-accent-pink',
    selectedBg: 'bg-accent-pink/60',
    timeBadgeBg: 'bg-accent-pink/60',
    icon: Stethoscope
  },
  'Routine Check-Up': {
    iconBg: 'bg-accent-green',
    selectedBg: 'bg-accent-green/60',
    timeBadgeBg: 'bg-accent-green/60',
    icon: ClipboardCheck
  },
  'Video Consultation': {
    iconBg: 'bg-accent-yellow',
    selectedBg: 'bg-accent-yellow/60',
    timeBadgeBg: 'bg-accent-yellow/60',
    icon: Video
  },
  'Report': {
    iconBg: 'bg-accent-sage',
    selectedBg: 'bg-accent-sage/60',
    timeBadgeBg: 'bg-accent-sage/60',
    icon: Plus
  },
  'Follow-up': {
    iconBg: 'bg-accent-sage',
    selectedBg: 'bg-accent-sage/60',
    timeBadgeBg: 'bg-accent-sage/60',
    icon: ClipboardCheck
  },
  'Consultation': {
    iconBg: 'bg-accent-green',
    selectedBg: 'bg-accent-green/60',
    timeBadgeBg: 'bg-accent-green/60',
    icon: Stethoscope
  },
}

interface PatientListProps {
  isLoading?: boolean
  onSelectPatient?: (patient: Patient) => void
  selectedPatientId?: string
}

export function PatientList({ isLoading = false, onSelectPatient, selectedPatientId }: PatientListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 p-3 bg-white/60 rounded-xl">
            <Skeleton className="h-11 w-11 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-7 w-20 rounded-lg" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-2 overflow-visible">
      {patients.map((patient, index) => {
        const config = visitTypeConfig[patient.visitType] || visitTypeConfig['Consultation']
        const IconComponent = config.icon
        const isSelected = selectedPatientId === patient.id

        return (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            key={patient.id}
            onClick={() => onSelectPatient?.(patient)}
            className={cn(
              'flex items-center gap-3 p-3 pr-32 cursor-pointer transition-[background-color,margin] duration-150 relative',
              isSelected
                ? `${config.selectedBg} rounded-l-xl rounded-r-none overflow-visible z-10`
                : 'bg-cream-dark hover:bg-cream-dark/80 rounded-xl mr-4 z-0'
            )}
          >
            {/* Inverted corner on SELECTED item only - connecting to VisitDetails */}
            {isSelected && (
              <InvertedCorner position="bottom-right" color={config.selectedBg} />
            )}


            {/* Avatar with Icon */}
            <div className={cn(
              'h-11 w-11 rounded-full flex items-center justify-center ml-1',
              isSelected ? 'bg-white' : config.iconBg
            )}>
              <IconComponent className="h-5 w-5 text-foreground/70" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">
                {patient.name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {patient.visitType}
              </p>
            </div>

            {/* Time Badge - colored by visit type, white when selected */}
            <div className={cn(
              'px-4 py-2 rounded-full w-[100px] text-center absolute',
              isSelected ? 'bg-white right-8' : `${config.timeBadgeBg} right-4`
            )}>
              <span className="text-xs font-semibold text-foreground tracking-wide">
                {patient.time}
              </span>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
