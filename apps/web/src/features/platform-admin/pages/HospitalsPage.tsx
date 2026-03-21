'use client'

import { HospitalTable } from '../components/HospitalTable'
import { CreateHospitalDialog } from '../components/CreateHospitalDialog'
import { useHospitals } from '../hooks/useHospitals'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'

export function HospitalsPage() {
  const { hospitals, isLoading, error, refetch } = useHospitals()

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Hospitals</h1>
        <CreateHospitalDialog onSuccess={refetch} />
      </div>

      {isLoading && <Skeleton className="h-48" />}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {hospitals && !isLoading && (
        <HospitalTable hospitals={hospitals} onRefresh={refetch} />
      )}
    </div>
  )
}
