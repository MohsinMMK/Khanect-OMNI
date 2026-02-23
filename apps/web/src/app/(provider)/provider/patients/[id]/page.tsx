import { PatientDetailsPageContent } from '@/features/patients/pages'

interface ProviderPatientPageProps {
  params: {
    id: string
  }
}

export default function ProviderPatientPage({ params }: ProviderPatientPageProps) {
  return (
    <PatientDetailsPageContent patientId={params.id} allPatientsHref="/provider/patients" />
  )
}
