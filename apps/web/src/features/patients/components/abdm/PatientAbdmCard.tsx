'use client'

import Link from 'next/link'
import type { AbdmPatientStatus } from '@khanect/api-client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface ConsentRequestSummary {
  id: string
  request_id: string
  status: string
  purpose_text: string
  hi_types: string[]
  valid_until: string
}

interface PatientAbdmCardProps {
  patientId: string
  status: AbdmPatientStatus
  consentRequest?: ConsentRequestSummary | null
  onCreateConsent?: () => void
  onPollStatus?: () => void
  onRevoke?: () => void
}

function consentStatusLabel(status: string): string {
  switch (status.toUpperCase()) {
    case 'REQUESTED':
      return 'Consent pending'
    case 'GRANTED':
      return 'Consent granted'
    case 'DENIED':
      return 'Consent denied'
    case 'REVOKED':
      return 'Consent revoked'
    case 'EXPIRED':
      return 'Consent expired'
    default:
      return status
  }
}

function abdmStatusVariant(
  status: AbdmPatientStatus['status'],
): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'ready':
      return 'default'
    case 'consent_pending':
    case 'records_syncing':
      return 'secondary'
    case 'error':
      return 'destructive'
    default:
      return 'outline'
  }
}

function abdmStatusLabel(status: AbdmPatientStatus['status']): string {
  switch (status) {
    case 'unlinked':
      return 'ABHA not linked'
    case 'linking':
      return 'Linking in progress'
    case 'consent_pending':
      return 'Consent pending'
    case 'records_syncing':
      return 'Records syncing'
    case 'ready':
      return 'Records ready'
    case 'error':
      return 'Linking error'
  }
}

export function PatientAbdmCard({
  patientId: _patientId,
  status,
  consentRequest,
  onCreateConsent,
  onPollStatus,
  onRevoke,
}: PatientAbdmCardProps) {
  const hasConsent = !!consentRequest

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/70 p-5 backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold tracking-tight">ABDM consent and records</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            ABHA linking status and consent management for this patient.
          </p>
        </div>
        <Badge variant={abdmStatusVariant(status.status)}>{abdmStatusLabel(status.status)}</Badge>
      </div>

      {/* ABHA number if available */}
      {status.abha_number && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">ABHA number:</span>
          <span className="font-mono font-medium">{status.abha_number}</span>
          {status.abha_address && (
            <span className="text-muted-foreground">({status.abha_address})</span>
          )}
        </div>
      )}

      {/* Active consent request details */}
      {hasConsent && consentRequest && (
        <div className="flex flex-col gap-1.5 rounded-lg border border-border/50 bg-muted/30 p-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-muted-foreground">Active consent request</span>
            <Badge variant="outline">{consentStatusLabel(consentRequest.status)}</Badge>
          </div>
          <p className="text-foreground">{consentRequest.purpose_text}</p>
          {consentRequest.hi_types.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {consentRequest.hi_types.map((type) => (
                <span
                  key={type}
                  className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
                >
                  {type}
                </span>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Valid until{' '}
            {new Date(consentRequest.valid_until).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>
      )}

      {/* Error details */}
      {status.status === 'error' && status.last_error && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {status.last_error}
        </p>
      )}

      {/* Staff action buttons */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCreateConsent}
        >
          Create consent request
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onPollStatus}
        >
          Poll ABDM status
        </Button>
        {hasConsent && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRevoke}
          >
            Revoke current request
          </Button>
        )}
      </div>

      {/* Patient continue/approve action link */}
      {hasConsent && consentRequest && (
        <div className="border-t border-border pt-3">
          <Link
            href={`/consent/${consentRequest.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Continue patient approval
          </Link>
        </div>
      )}
    </div>
  )
}
