'use client'

import { PlatformStatsCards } from '../components/PlatformStatsCards'
import { HospitalTable } from '../components/HospitalTable'
import { CreateHospitalDialog } from '../components/CreateHospitalDialog'
import { useHospitals } from '../hooks/useHospitals'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'

export function PlatformOverviewPage() {
  const { hospitals, isLoading, error, refetch } = useHospitals()

  return (
    <div className="flex flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">Platform Overview</h1>

      <PlatformStatsCards />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Hospitals</h2>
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
    </div>
  )
}
