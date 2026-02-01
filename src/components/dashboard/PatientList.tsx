'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { Patient } from './VisitDetails'

// Placeholder patient data with extended info for VisitDetails
export const patients: Patient[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    patientId: 'PT-1001',
    age: 34,
    gender: 'Female',
    visitType: 'Emergency Visit',
    time: '09:15 AM',
    conditions: ['Fever', 'Cough'],
    lastChecked: '2 hours ago',
    prescription: [
      { medication: 'Paracetamol', dosage: '500mg', frequency: 'Every 6 hours' },
      { medication: 'Cough Syrup', dosage: '10ml', frequency: 'Twice daily' },
    ],
    observations: 'Patient shows improvement. Temperature down from 102F to 99F. Continue current medication.'
  },
  {
    id: '2',
    name: 'Michael Chen',
    patientId: 'PT-1002',
    age: 45,
    gender: 'Male',
    visitType: 'Routine Check-Up',
    time: '09:45 AM',
    conditions: ['Diabetes', 'Hypertension'],
    lastChecked: '1 hour ago',
    prescription: [
      { medication: 'Metformin', dosage: '500mg', frequency: 'With meals' },
    ],
    observations: 'Blood sugar levels stable. Advised dietary modifications.'
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    patientId: 'PT-1003',
    age: 28,
    gender: 'Female',
    visitType: 'Follow-up',
    time: '10:00 AM',
    conditions: ['Headache'],
    lastChecked: '30 mins ago',
  },
  {
    id: '4',
    name: 'David Kim',
    patientId: 'PT-1004',
    age: 52,
    gender: 'Male',
    visitType: 'Consultation',
    time: '10:30 AM',
    conditions: ['Heart Burn'],
    prescription: [
      { medication: 'Omeprazole', dosage: '20mg', frequency: 'Before breakfast' },
    ],
  },
  {
    id: '5',
    name: 'Lisa Thompson',
    patientId: 'PT-1005',
    age: 39,
    gender: 'Female',
    visitType: 'Emergency Visit',
    time: '11:00 AM',
    conditions: ['Fever', 'Cough', 'Headache'],
  },
]

const avatarColors = [
  'bg-accent-pink',
  'bg-accent-yellow',
  'bg-accent-sage',
  'bg-accent-sky',
]

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

interface PatientListProps {
  isLoading?: boolean
  onSelectPatient?: (patient: Patient) => void
  selectedPatientId?: string
}

export function PatientList({ isLoading = false, onSelectPatient, selectedPatientId }: PatientListProps) {
  // const [filter, setFilter] = useState('today') // TODO: Implement filter functionality

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-16" />
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <Skeleton className="h-5 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between py-4">
        <CardTitle className="text-base font-semibold">Patient List</CardTitle>
        <button
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Today
          <ChevronDown className="h-4 w-4" />
        </button>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {patients.map((patient, index) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              key={patient.id}
              onClick={() => onSelectPatient?.(patient)}
              className={cn(
                'flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors',
                selectedPatientId === patient.id
                  ? 'bg-accent-pink/20 border border-accent-pink/30'
                  : 'hover:bg-cream-dark'
              )}
            >
              {/* Avatar */}
              <Avatar className="h-11 w-11">
                <AvatarImage src={undefined} alt={patient.name} />
                <AvatarFallback className={cn(
                  'text-foreground text-sm font-medium',
                  avatarColors[index % avatarColors.length]
                )}>
                  {getInitials(patient.name)}
                </AvatarFallback>
              </Avatar>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {patient.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {patient.visitType}
                </p>
              </div>

              {/* Time Badge */}
              <div className="px-2.5 py-1 bg-cream-dark rounded-lg">
                <span className="text-xs font-medium text-foreground">
                  {patient.time}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
