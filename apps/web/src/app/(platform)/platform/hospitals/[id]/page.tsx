import { HospitalDetailPage } from '@/features/platform-admin/pages/HospitalDetailPage'

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <HospitalDetailPage paramsPromise={params} />
}
