import { PatientDetailsPageContent } from '@/features/patients/pages'

interface ProviderPatientPageProps {
  params: Promise<{ id: string }>
}

export default async function ProviderPatientPage({ params }: ProviderPatientPageProps) {
  const { id } = await params

  return (
    <PatientDetailsPageContent
      patientId={id}
      allPatientsHref="/provider/patients"
      showClinicalCopilot
    />
  )
}
