'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { trpc } from '@/lib/trpc/react'

interface AbdmIntakeStepProps {
  patientId: string
  onComplete?: () => void
  onSkip?: () => void
}

type IntakeStage =
  | 'idle'
  | 'auth_discovered'
  | 'otp_requested'
  | 'otp_submitted'
  | 'linked'
  | 'error'

interface LinkState {
  stage: IntakeStage
  transactionId?: string
  authModes?: string[]
  linkReference?: string
  error?: string
}

function statusLabel(stage: IntakeStage): string {
  switch (stage) {
    case 'idle':
      return 'Not started'
    case 'auth_discovered':
      return 'Auth modes discovered'
    case 'otp_requested':
      return 'OTP sent to mobile'
    case 'otp_submitted':
      return 'OTP verified'
    case 'linked':
      return 'ABHA linked'
    case 'error':
      return 'Error — see guidance below'
  }
}

export function AbdmIntakeStep({ patientId, onComplete, onSkip }: AbdmIntakeStepProps) {
  const [abhaNumber, setAbhaNumber] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [linkState, setLinkState] = useState<LinkState>({ stage: 'idle' })

  const discoverMutation = trpc.abdm.linking.discoverAuthModes.useMutation({
    onSuccess: (data: { transaction_id: string; auth_modes: readonly string[] }) => {
      setLinkState({
        stage: 'auth_discovered',
        transactionId: data.transaction_id,
        authModes: [...data.auth_modes],
      })
    },
    onError: (err: { message: string }) => {
      setLinkState((prev: LinkState) => ({ ...prev, stage: 'error', error: err.message }))
    },
  })

  const initiateOtpMutation = trpc.abdm.linking.initiateOtp.useMutation({
    onSuccess: (data: { transaction_id: string }) => {
      setLinkState((prev: LinkState) => ({ ...prev, stage: 'otp_requested', transactionId: data.transaction_id }))
    },
    onError: (err: { message: string }) => {
      setLinkState((prev: LinkState) => ({ ...prev, stage: 'error', error: err.message }))
    },
  })

  const submitOtpMutation = trpc.abdm.linking.submitOtp.useMutation({
    onSuccess: (data: { link_reference: string }) => {
      setLinkState((prev: LinkState) => ({ ...prev, stage: 'otp_submitted', linkReference: data.link_reference }))
    },
    onError: (err: { message: string }) => {
      setLinkState((prev: LinkState) => ({ ...prev, stage: 'error', error: err.message }))
    },
  })

  const confirmLinkMutation = trpc.abdm.linking.confirmLink.useMutation({
    onSuccess: () => {
      setLinkState((prev: LinkState) => ({ ...prev, stage: 'linked' }))
      onComplete?.()
    },
    onError: (err: { message: string }) => {
      setLinkState((prev: LinkState) => ({ ...prev, stage: 'error', error: err.message }))
    },
  })

  const isWorking =
    discoverMutation.isPending ||
    initiateOtpMutation.isPending ||
    submitOtpMutation.isPending ||
    confirmLinkMutation.isPending

  const handleDiscover = () => {
    if (!abhaNumber.trim()) return
    discoverMutation.mutate({ patient_id: patientId, abha_number: abhaNumber.trim() })
  }

  const handleRequestOtp = () => {
    if (!abhaNumber.trim()) return
    initiateOtpMutation.mutate({
      patient_id: patientId,
      abha_number: abhaNumber.trim(),
      auth_mode: 'MOBILE_OTP',
    })
  }

  const handleVerifyOtp = () => {
    if (!linkState.transactionId || !otpCode.trim()) return
    submitOtpMutation.mutate({
      patient_id: patientId,
      transaction_id: linkState.transactionId,
      otp: otpCode.trim(),
    })
  }

  const handleConfirmLink = () => {
    if (!linkState.transactionId || !linkState.linkReference) return
    confirmLinkMutation.mutate({
      patient_id: patientId,
      transaction_id: linkState.transactionId,
      link_reference: linkState.linkReference,
    })
  }

  const handleReset = () => {
    setLinkState({ stage: 'idle' })
    setOtpCode('')
  }

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-border/70 bg-card/70 p-6 backdrop-blur-xl">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight">ABHA linking</h2>
        <p className="text-sm text-muted-foreground">
          Discover available ABDM auth modes before requesting an OTP.
        </p>
      </div>

      {linkState.stage === 'linked' ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-success">ABHA linked successfully.</p>
          {onComplete && (
            <Button type="button" onClick={onComplete} className="w-fit">
              Continue to next step
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Stage indicator */}
          <p className="text-xs text-muted-foreground">
            Status: <span className="font-medium text-foreground">{statusLabel(linkState.stage)}</span>
          </p>

          {/* ABHA number input */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="abha-number">ABHA number</Label>
            <Input
              id="abha-number"
              value={abhaNumber}
              onChange={(e) => setAbhaNumber(e.target.value)}
              placeholder="14-digit ABHA number"
              disabled={isWorking || linkState.stage !== 'idle'}
            />
          </div>

          {/* Action buttons row */}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleDiscover}
              disabled={isWorking || !abhaNumber.trim() || linkState.stage !== 'idle'}
            >
              Discover auth modes
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleRequestOtp}
              disabled={
                isWorking ||
                !abhaNumber.trim() ||
                (linkState.stage !== 'idle' && linkState.stage !== 'auth_discovered')
              }
            >
              Request mobile OTP
            </Button>
          </div>

          {/* OTP entry */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="otp-code">OTP code</Label>
            <Input
              id="otp-code"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter OTP sent to patient"
              disabled={isWorking || linkState.stage !== 'otp_requested'}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={handleVerifyOtp}
              disabled={isWorking || !otpCode.trim() || linkState.stage !== 'otp_requested'}
            >
              Verify OTP and link ABHA
            </Button>

            {linkState.stage === 'otp_submitted' && linkState.linkReference && (
              <Button
                type="button"
                onClick={handleConfirmLink}
                disabled={isWorking}
              >
                Confirm ABHA link
              </Button>
            )}
          </div>

          {/* Error state with retry guidance */}
          {linkState.stage === 'error' && (
            <div className="flex flex-col gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm">
              <p className="font-medium text-destructive">{linkState.error ?? 'An error occurred.'}</p>
              <details>
                <summary className="cursor-pointer font-medium text-muted-foreground">
                  Retry guidance
                </summary>
                <div className="mt-2 flex flex-col gap-1 text-muted-foreground">
                  <p>1. Verify the ABHA number is correct (14 digits, no dashes).</p>
                  <p>2. Ensure the patient&apos;s mobile number is active and reachable.</p>
                  <p>3. Wait 60 seconds before requesting a new OTP.</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2 w-fit"
                    onClick={handleReset}
                  >
                    Start over
                  </Button>
                </div>
              </details>
              <details>
                <summary className="cursor-pointer font-medium text-muted-foreground">
                  Fallback for ABDM desk follow-up
                </summary>
                <div className="mt-2 text-muted-foreground">
                  <p>
                    If linking fails after two attempts, note the patient&apos;s ABHA number and refer to the
                    ABDM helpdesk (1800-11-4477) for manual verification. The patient record will be
                    created without ABHA linking and can be linked later from the patient detail page.
                  </p>
                </div>
              </details>
            </div>
          )}
        </div>
      )}

      {onSkip && linkState.stage !== 'linked' && (
        <div className="border-t border-border pt-4">
          <button
            type="button"
            className="text-sm text-muted-foreground underline-offset-2 hover:underline"
            onClick={onSkip}
          >
            Skip ABHA linking for now
          </button>
        </div>
      )}
    </div>
  )
}
