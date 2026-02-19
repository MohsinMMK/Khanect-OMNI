import { PatientDetailsPageContent } from '@/features/patients/pages'

interface DashboardPatientPageProps {
  params: {
    id: string
  }
}

export default function DashboardPatientPage({ params }: DashboardPatientPageProps) {
  return <PatientDetailsPageContent patientId={params.id} allPatientsHref="/patients" />
}
