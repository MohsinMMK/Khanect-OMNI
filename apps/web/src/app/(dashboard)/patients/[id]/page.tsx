import { PatientDetailsPageContent } from '@/features/patients/pages'

interface DashboardPatientPageProps {
  params: Promise<{ id: string }>
}

export default async function DashboardPatientPage({ params }: DashboardPatientPageProps) {
  const { id } = await params
  return <PatientDetailsPageContent patientId={id} allPatientsHref="/patients" />
}
