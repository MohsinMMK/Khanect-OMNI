'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Clock, FileText } from 'lucide-react'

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
  prescription?: {
    medication: string
    dosage: string
    frequency: string
  }[]
  observations?: string
}

interface VisitDetailsProps {
  patient: Patient | null
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const conditionColors: Record<string, string> = {
  'Fever': 'bg-destructive/20 text-destructive border-destructive/30',
  'Cough': 'bg-accent-yellow/30 text-yellow-800 border-accent-yellow/40',
  'Heart Burn': 'bg-accent-pink/30 text-pink-800 border-accent-pink/40',
  'Headache': 'bg-accent-sky/30 text-sky-800 border-accent-sky/40',
  'Diabetes': 'bg-accent-sage/30 text-green-800 border-accent-sage/40',
  'Hypertension': 'bg-destructive/20 text-destructive border-destructive/30',
}

export function VisitDetails({ patient }: VisitDetailsProps) {
  if (!patient) {
    return (
      <Card className="h-full">
        <CardContent className="flex items-center justify-center h-full min-h-[300px]">
          <p className="text-muted-foreground text-sm">Select a patient to view details</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold">Visit Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Patient Info Header */}
        <div className="flex items-start gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={patient.avatar} alt={patient.name} />
            <AvatarFallback className="bg-accent-pink/20 text-foreground text-sm font-medium">
              {getInitials(patient.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground">{patient.name}</h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
              <span>ID: {patient.patientId}</span>
              <span>{patient.age} yrs</span>
              <span>{patient.gender}</span>
            </div>
          </div>
        </div>

        {/* Conditions */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Conditions</p>
          <div className="flex flex-wrap gap-2">
            {patient.conditions.map((condition) => (
              <Badge
                key={condition}
                variant="outline"
                className={conditionColors[condition] || 'bg-muted text-muted-foreground'}
              >
                {condition}
              </Badge>
            ))}
          </div>
        </div>

        {/* Last Checked */}
        {patient.lastChecked && (
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Last checked:</span>
            <span className="font-medium text-foreground">{patient.lastChecked}</span>
          </div>
        )}

        {/* Prescription */}
        {patient.prescription && patient.prescription.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Prescription</p>
            <div className="space-y-2">
              {patient.prescription.map((rx, idx) => (
                <div key={idx} className="flex items-start gap-2 bg-cream-dark rounded-lg p-2.5">
                  <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{rx.medication}</p>
                    <p className="text-xs text-muted-foreground">
                      {rx.dosage} - {rx.frequency}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Observations */}
        {patient.observations && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Observations</p>
            <p className="text-sm text-foreground bg-cream-dark rounded-lg p-3">
              {patient.observations}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
