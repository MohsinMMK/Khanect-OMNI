import { Suspense } from 'react'
import { NewPatientPageContent } from '@/features/patients/pages'

export default function NewPatientPage() {
  return (
    <Suspense>
      <NewPatientPageContent />
    </Suspense>
  )
}
