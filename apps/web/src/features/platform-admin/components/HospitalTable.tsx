'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PencilSimple, XCircle, CheckCircle, ArrowRight } from '@phosphor-icons/react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { HospitalStatusBadge } from './HospitalStatusBadge'
import { EditHospitalSheet } from './EditHospitalSheet'
import { getWebTrpcClient } from '@/lib/trpc/client'
import type { Hospital } from '../hooks/useHospitals'

type Props = {
  hospitals: Hospital[]
  onRefresh: () => void
}

function HospitalRow({ hospital, onRefresh }: { hospital: Hospital; onRefresh: () => void }) {
  const [editOpen, setEditOpen] = useState(false)
  const [isToggling, setIsToggling] = useState(false)

  const handleToggle = async () => {
    setIsToggling(true)
    try {
      await getWebTrpcClient().platform.toggleHospitalActive.mutate({
        id: hospital.id,
        isActive: !hospital.isActive,
      })
      onRefresh()
    } finally {
      setIsToggling(false)
    }
  }

  return (
    <>
      <TableRow>
        <TableCell>
          <div className="font-medium">{hospital.name}</div>
          <div className="text-sm text-muted-foreground">{hospital.slug}</div>
        </TableCell>
        <TableCell>
          <HospitalStatusBadge isActive={hospital.isActive} planType={hospital.planType} />
        </TableCell>
        <TableCell>{hospital.userCount}</TableCell>
        <TableCell>{new Date(hospital.insertedAt).toLocaleDateString()}</TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditOpen(true)}
              aria-label="Edit hospital"
            >
              <PencilSimple data-icon="inline-start" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleToggle}
              disabled={isToggling}
              aria-label={hospital.isActive ? 'Deactivate hospital' : 'Activate hospital'}
            >
              {hospital.isActive ? (
                <XCircle data-icon="inline-start" />
              ) : (
                <CheckCircle data-icon="inline-start" />
              )}
            </Button>

            <Link
              href={`/platform/hospitals/${hospital.id}`}
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
              aria-label="View hospital details"
            >
              <ArrowRight data-icon="inline-start" />
            </Link>
          </div>
        </TableCell>
      </TableRow>

      <EditHospitalSheet
        hospital={hospital}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSuccess={onRefresh}
      />
    </>
  )
}

export function HospitalTable({ hospitals, onRefresh }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name / Slug</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Users</TableHead>
          <TableHead>Created</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {hospitals.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              No hospitals found.
            </TableCell>
          </TableRow>
        ) : (
          hospitals.map((hospital) => (
            <HospitalRow key={hospital.id} hospital={hospital} onRefresh={onRefresh} />
          ))
        )}
      </TableBody>
    </Table>
  )
}
