import { PatientConsentApprovalPage } from '@/features/patients/components/abdm/PatientConsentApprovalPage'

interface ConsentPageProps {
  params: Promise<{ id: string }>
}

export default async function ConsentPage({ params }: ConsentPageProps) {
  const { id } = await params
  return (
    <div className="min-h-screen bg-muted p-6 font-sans dark:bg-background md:p-8">
      <div className="mx-auto w-full max-w-2xl">
        <PatientConsentApprovalPage consentId={id} />
      </div>
    </div>
  )
}
