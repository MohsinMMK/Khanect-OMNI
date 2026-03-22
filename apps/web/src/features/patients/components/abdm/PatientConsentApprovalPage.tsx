'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { trpc } from '@/lib/trpc/react'

interface PatientConsentApprovalPageProps {
  consentId: string
}

function statusLabel(status: string): string {
  switch (status.toUpperCase()) {
    case 'REQUESTED':
      return 'Requested'
    case 'GRANTED':
      return 'Granted'
    case 'DENIED':
      return 'Denied'
    case 'REVOKED':
      return 'Revoked'
    case 'EXPIRED':
      return 'Expired'
    default:
      return status
  }
}

function statusVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status.toUpperCase()) {
    case 'GRANTED':
      return 'default'
    case 'REQUESTED':
      return 'secondary'
    case 'DENIED':
    case 'REVOKED':
    case 'EXPIRED':
      return 'destructive'
    default:
      return 'outline'
  }
}

export function PatientConsentApprovalPage({ consentId }: PatientConsentApprovalPageProps) {
  const [approveError, setApproveError] = useState<string | null>(null)
  const [approvedStatus, setApprovedStatus] = useState<string | null>(null)

  const { data, isLoading, error } = trpc.abdm.consent.patientView.useQuery({ id: consentId })

  const approveMutation = trpc.abdm.consent.patientApprove.useMutation({
    onSuccess: (result: { success: boolean; status: string }) => {
      setApprovedStatus(result.status)
    },
    onError: (err: { message: string }) => {
      setApproveError(err.message)
    },
  })

  const handleApprove = () => {
    setApproveError(null)
    approveMutation.mutateAsync({ id: consentId }).catch(() => {
      // error handled via onError
    })
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading consent request...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-destructive">Consent request not found or no longer available.</p>
      </div>
    )
  }

  const currentStatus = approvedStatus ?? data.status

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Review ABDM consent</h1>
          {data.patient_display_name && (
            <p className="mt-1 text-sm text-muted-foreground">
              For: <span className="font-medium text-foreground">{data.patient_display_name}</span>
            </p>
          )}
        </div>
        <Badge variant={statusVariant(currentStatus)}>{statusLabel(currentStatus)}</Badge>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/70 p-6 backdrop-blur-xl">
        {/* Purpose */}
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Purpose of access
          </p>
          <p className="text-sm text-foreground">{data.purpose_text}</p>
        </div>

        {/* Health information types */}
        {data.hi_types && data.hi_types.length > 0 && (
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Health information types
            </p>
            <div className="flex flex-wrap gap-1.5">
              {data.hi_types.map((type: string) => (
                <span
                  key={type}
                  className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                >
                  {type}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Validity window */}
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Validity window
          </p>
          <p className="text-sm text-foreground">
            {data.valid_from
              ? new Date(data.valid_from).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Now'}{' '}
            &mdash;{' '}
            {data.valid_until
              ? new Date(data.valid_until).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Indefinite'}
          </p>
        </div>
      </div>

      {/* Approve action */}
      {currentStatus === 'REQUESTED' ? (
        <div className="flex flex-col gap-3">
          {approveError && (
            <p className="text-sm text-destructive">{approveError}</p>
          )}
          <div className="flex gap-3">
            <Button
              type="button"
              onClick={handleApprove}
              disabled={approveMutation.isPending}
            >
              {approveMutation.isPending ? 'Approving...' : 'Approve consent request'}
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          This consent request has been {statusLabel(currentStatus).toLowerCase()} and cannot be
          modified.
        </p>
      )}
    </div>
  )
}
