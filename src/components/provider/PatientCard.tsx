'use client'

import { 
  Heart, 
  Activity, 
  Thermometer, 
  Droplets,
  FileText,
  Pill,
  Stethoscope
} from 'lucide-react'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export interface PatientData {
  id: string
  name: string
  age: number
  gender: 'M' | 'F' | 'O'
  room: string
  bed: string
  admissionDate: string
  diagnosis: string
  diagnosisCategory: 'critical' | 'stable' | 'observation'
  vitals: {
    heartRate: number
    bloodPressure: { systolic: number; diastolic: number }
    spO2: number
    temperature: number
  }
  recentNotes?: string
  attendingDoctor?: string
}

interface PatientCardProps {
  patient: PatientData
  isActive?: boolean
  onAction?: (action: 'notes' | 'orders' | 'vitals') => void
}

const diagnosisColors = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  stable: 'bg-green-100 text-green-700 border-green-200',
  observation: 'bg-amber-100 text-amber-700 border-amber-200',
}

export function PatientCard({ patient, isActive = false, onAction }: PatientCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  const getVitalStatus = (type: string, value: number) => {
    switch (type) {
      case 'heartRate':
        return value < 60 || value > 100 ? 'text-red-500' : 'text-green-600'
      case 'spO2':
        return value < 95 ? 'text-red-500' : 'text-green-600'
      case 'temperature':
        return value < 36 || value > 37.5 ? 'text-amber-500' : 'text-green-600'
      default:
        return 'text-foreground'
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      <Card className={cn(
        'transition-all duration-300 border-2',
        isActive 
          ? 'border-accent-green shadow-lg' 
          : 'border-transparent hover:border-accent-green/50'
      )}>
        <CardContent className="p-5">
          {/* Header: Name & Room */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-lg text-foreground">{patient.name}</h3>
              <p className="text-sm text-muted-foreground">
                {patient.age} yrs • {patient.gender === 'M' ? 'Male' : patient.gender === 'F' ? 'Female' : 'Other'}
              </p>
            </div>
            <div className="text-right">
              <p className="font-medium text-sm">Room {patient.room}</p>
              <p className="text-xs text-muted-foreground">Bed {patient.bed}</p>
            </div>
          </div>

          {/* Diagnosis Badge */}
          <div className="mb-4">
            <Badge 
              variant="outline" 
              className={cn('text-xs font-medium', diagnosisColors[patient.diagnosisCategory])}
            >
              {patient.diagnosis}
            </Badge>
            <p className="text-xs text-muted-foreground mt-1">
              Admitted: {formatDate(patient.admissionDate)}
            </p>
          </div>

          {/* Vitals Grid */}
          <div className="grid grid-cols-4 gap-3 p-3 bg-cream rounded-lg mb-4">
            <div className="text-center">
              <Heart className={cn('h-4 w-4 mx-auto mb-1', getVitalStatus('heartRate', patient.vitals.heartRate))} />
              <p className={cn('text-sm font-medium', getVitalStatus('heartRate', patient.vitals.heartRate))}>
                {patient.vitals.heartRate}
              </p>
              <p className="text-[10px] text-muted-foreground">BPM</p>
            </div>
            <div className="text-center">
              <Activity className="h-4 w-4 mx-auto mb-1 text-blue-500" />
              <p className="text-sm font-medium">
                {patient.vitals.bloodPressure.systolic}/{patient.vitals.bloodPressure.diastolic}
              </p>
              <p className="text-[10px] text-muted-foreground">mmHg</p>
            </div>
            <div className="text-center">
              <Droplets className={cn('h-4 w-4 mx-auto mb-1', getVitalStatus('spO2', patient.vitals.spO2))} />
              <p className={cn('text-sm font-medium', getVitalStatus('spO2', patient.vitals.spO2))}>
                {patient.vitals.spO2}%
              </p>
              <p className="text-[10px] text-muted-foreground">SpO₂</p>
            </div>
            <div className="text-center">
              <Thermometer className={cn('h-4 w-4 mx-auto mb-1', getVitalStatus('temperature', patient.vitals.temperature))} />
              <p className={cn('text-sm font-medium', getVitalStatus('temperature', patient.vitals.temperature))}>
                {patient.vitals.temperature}°
              </p>
              <p className="text-[10px] text-muted-foreground">Temp</p>
            </div>
          </div>

          {/* Recent Notes */}
          {patient.recentNotes && (
            <div className="p-3 bg-accent-green/10 rounded-lg mb-4">
              <p className="text-xs text-muted-foreground mb-1">Recent Notes</p>
              <p className="text-sm text-foreground line-clamp-2">{patient.recentNotes}</p>
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex gap-2">
            <button 
              onClick={() => onAction?.('notes')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-accent-yellow/20 hover:bg-accent-yellow/30 rounded-lg text-xs font-medium transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              Notes
            </button>
            <button 
              onClick={() => onAction?.('orders')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-accent-pink/20 hover:bg-accent-pink/30 rounded-lg text-xs font-medium transition-colors"
            >
              <Pill className="h-3.5 w-3.5" />
              Orders
            </button>
            <button 
              onClick={() => onAction?.('vitals')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-accent-sage/20 hover:bg-accent-sage/30 rounded-lg text-xs font-medium transition-colors"
            >
              <Stethoscope className="h-3.5 w-3.5" />
              Vitals
            </button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
