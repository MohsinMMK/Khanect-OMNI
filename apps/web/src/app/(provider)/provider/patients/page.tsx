import { PatientsIndexPageContent } from '@/features/patients/pages'

export default function ProviderPatientsPage() {
  return (
    <PatientsIndexPageContent
      title="Patients"
      description="View and manage your clinical patients"
      detailsBasePath="/provider/patients"
    />
  )
}
