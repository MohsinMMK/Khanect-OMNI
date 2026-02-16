'use client'

import { useTenant } from '@/features/auth/context/TenantContext'
import { 
  PatientCardStack, 
  TaskStream, 
  SmartAlerts,
  type PatientData,
  type TaskItem,
  type AlertItem
} from '@/features/provider/components'

// Mock data for demonstration
const mockPatients: PatientData[] = [
  {
    id: '1',
    name: 'Rajesh Kumar',
    age: 45,
    gender: 'M',
    room: '301',
    bed: 'A',
    admissionDate: '2026-01-28',
    diagnosis: 'Acute Myocardial Infarction',
    diagnosisCategory: 'critical',
    vitals: {
      heartRate: 92,
      bloodPressure: { systolic: 140, diastolic: 90 },
      spO2: 96,
      temperature: 37.2,
    },
    recentNotes: 'Patient stable post-procedure. Continue monitoring cardiac enzymes.',
    attendingDoctor: 'Dr. Sharma',
  },
  {
    id: '2',
    name: 'Priya Patel',
    age: 32,
    gender: 'F',
    room: '205',
    bed: 'B',
    admissionDate: '2026-01-30',
    diagnosis: 'Type 2 Diabetes - Glycemic Control',
    diagnosisCategory: 'observation',
    vitals: {
      heartRate: 78,
      bloodPressure: { systolic: 125, diastolic: 82 },
      spO2: 99,
      temperature: 36.8,
    },
    recentNotes: 'Insulin regimen adjusted. Fasting glucose improving.',
    attendingDoctor: 'Dr. Reddy',
  },
  {
    id: '3',
    name: 'Amit Singh',
    age: 58,
    gender: 'M',
    room: '401',
    bed: 'A',
    admissionDate: '2026-01-25',
    diagnosis: 'Post-operative Recovery (Appendectomy)',
    diagnosisCategory: 'stable',
    vitals: {
      heartRate: 72,
      bloodPressure: { systolic: 118, diastolic: 76 },
      spO2: 98,
      temperature: 36.9,
    },
    recentNotes: 'Recovery progressing well. Plan for discharge tomorrow.',
    attendingDoctor: 'Dr. Gupta',
  },
  {
    id: '4',
    name: 'Sunita Devi',
    age: 67,
    gender: 'F',
    room: '302',
    bed: 'C',
    admissionDate: '2026-01-29',
    diagnosis: 'Pneumonia (Community Acquired)',
    diagnosisCategory: 'observation',
    vitals: {
      heartRate: 88,
      bloodPressure: { systolic: 130, diastolic: 85 },
      spO2: 93,
      temperature: 38.1,
    },
    recentNotes: 'Started on IV antibiotics. O2 supplementation continued.',
    attendingDoctor: 'Dr. Sharma',
  },
]

const mockTasks: TaskItem[] = [
  {
    id: 't1',
    type: 'medication',
    title: 'Administer Insulin (10 units)',
    patientName: 'Priya Patel',
    priority: 'high',
    dueTime: '10:30 AM',
  },
  {
    id: 't2',
    type: 'vitals',
    title: 'Record vitals - Q4H monitoring',
    patientName: 'Rajesh Kumar',
    priority: 'critical',
    dueTime: '11:00 AM',
  },
  {
    id: 't3',
    type: 'documentation',
    title: 'Complete discharge summary',
    patientName: 'Amit Singh',
    priority: 'normal',
    dueTime: '2:00 PM',
  },
  {
    id: 't4',
    type: 'medication',
    title: 'Start IV Antibiotics - 2nd dose',
    patientName: 'Sunita Devi',
    priority: 'high',
    dueTime: '12:00 PM',
  },
  {
    id: 't5',
    type: 'vitals',
    title: 'Check SpO2 levels',
    patientName: 'Sunita Devi',
    priority: 'critical',
    dueTime: '10:45 AM',
  },
]

const mockAlerts: AlertItem[] = [
  {
    id: 'a1',
    type: 'critical',
    title: 'Low SpO2 Alert',
    message: 'Oxygen saturation dropped below 94%. Requires immediate attention.',
    patientName: 'Sunita Devi',
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(), // 5 mins ago
  },
  {
    id: 'a2',
    type: 'lab',
    title: 'Lab Results Ready',
    message: 'Cardiac enzyme panel results are now available. Troponin elevated.',
    patientName: 'Rajesh Kumar',
    timestamp: new Date(Date.now() - 25 * 60000).toISOString(), // 25 mins ago
  },
  {
    id: 'a3',
    type: 'medication',
    title: 'Medication Due',
    message: 'Scheduled medication due in 15 minutes.',
    patientName: 'Priya Patel',
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(), // 2 mins ago
  },
]

export default function ProviderDashboard() {
  const { profile, isLoading } = useTenant()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            {getGreeting()}, {profile?.full_name?.split(' ')[0] || 'Doctor'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            You have {mockPatients.length} patients assigned today
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium">
            {new Date().toLocaleDateString('en-IN', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'long' 
            })}
          </p>
          <p className="text-xs text-muted-foreground">
            Shift: 8:00 AM - 4:00 PM
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Patient Cards - Takes 2 columns */}
        <div className="lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">My Patients</h2>
            <p className="text-xs text-muted-foreground">Swipe or use arrow keys to navigate</p>
          </div>
          <PatientCardStack 
            patients={mockPatients}
            onPatientChange={(patient, index) => {
              console.log('Current patient:', patient.name, 'Index:', index)
            }}
          />
        </div>

        {/* Right Column - Tasks & Alerts */}
        <div className="space-y-6">
          <TaskStream 
            tasks={mockTasks}
            onComplete={(taskId) => console.log('Task completed:', taskId)}
            onViewAll={() => console.log('View all tasks')}
          />
          
          <SmartAlerts 
            alerts={mockAlerts}
            onDismiss={(alertId) => console.log('Alert dismissed:', alertId)}
            onViewAll={() => console.log('View all alerts')}
          />
        </div>
      </div>
    </div>
  )
}
