'use client'

import { useTenant } from '@/features/auth/context/TenantContext'
import { patients as clinicalPatients } from '@/features/dashboard/components/PatientList'
import { ClinicalWorklistPanel } from '@/features/dashboard/components/ClinicalWorklistPanel'
import { 
  TaskStream, 
  SmartAlerts,
  type TaskItem,
  type AlertItem
} from '@/features/provider/components'

const mockTasks: TaskItem[] = [
  {
    id: 't1',
    type: 'medication',
    title: 'Administer Insulin (10 units)',
    patientName: clinicalPatients[1].name,
    priority: 'high',
    dueTime: '10:30 AM',
  },
  {
    id: 't2',
    type: 'vitals',
    title: 'Record vitals - Q4H monitoring',
    patientName: clinicalPatients[0].name,
    priority: 'critical',
    dueTime: '11:00 AM',
  },
  {
    id: 't3',
    type: 'documentation',
    title: 'Complete discharge summary',
    patientName: clinicalPatients[2].name,
    priority: 'normal',
    dueTime: '2:00 PM',
  },
  {
    id: 't4',
    type: 'medication',
    title: 'Start IV Antibiotics - 2nd dose',
    patientName: clinicalPatients[0].name,
    priority: 'high',
    dueTime: '12:00 PM',
  },
  {
    id: 't5',
    type: 'vitals',
    title: 'Check SpO2 levels',
    patientName: clinicalPatients[1].name,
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
    patientName: clinicalPatients[0].name,
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(), // 5 mins ago
  },
  {
    id: 'a2',
    type: 'lab',
    title: 'Lab Results Ready',
    message: 'Cardiac enzyme panel results are now available. Troponin elevated.',
    patientName: clinicalPatients[1].name,
    timestamp: new Date(Date.now() - 25 * 60000).toISOString(), // 25 mins ago
  },
  {
    id: 'a3',
    type: 'medication',
    title: 'Medication Due',
    message: 'Scheduled medication due in 15 minutes.',
    patientName: clinicalPatients[0].name,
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
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            {getGreeting()}, {profile?.full_name?.split(' ')[0] || 'Doctor'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Clinical worklist, pending tasks, and smart alerts for your shift.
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
            <h2 className="text-lg font-semibold">Clinical worklist</h2>
            <p className="text-xs text-muted-foreground">Review today&apos;s patients and open visit details.</p>
          </div>
          <ClinicalWorklistPanel patientProfileBasePath="/provider/patients" />
        </div>

        {/* Right Column - Tasks & Alerts */}
        <div className="flex flex-col gap-6">
          <TaskStream tasks={mockTasks} />
          
          <SmartAlerts alerts={mockAlerts} />
        </div>
      </div>
    </div>
  )
}
