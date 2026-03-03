import { PatientsIndexPageContent } from '@/features/patients/pages'

export default function PatientsIndexPage() {
  return (
    <PatientsIndexPageContent
      title="Patients List"
      description="View and manage all registered patients"
      detailsBasePath="/patients"
      createHref="/patients/new"
    />
  )
}
