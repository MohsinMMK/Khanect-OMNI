"use client"

import { Shield, ShieldCheck, ShieldWarning, X, FileText, UserRound, AlertCircle } from "@/components/icons/phosphor"
import { Button } from "@/components/ui/button"
import type { PatientComplianceSummary } from "@khanect/api-client/schemas"

export interface ProviderComplianceCopilotContext {
  source: "patient-detail" | "provider-dashboard"
  patientId?: string
  patientName?: string
  complianceData?: PatientComplianceSummary | null
  isLoading?: boolean
  error?: string | null
}

interface ProviderComplianceCopilotSidebarProps {
  context: ProviderComplianceCopilotContext
  onClose: () => void
}

const sourceLabels: Record<ProviderComplianceCopilotContext["source"], string> = {
  "patient-detail": "Patient detail",
  "provider-dashboard": "Provider dashboard",
}

function ConsentStatusBadge({ status }: { status: string }) {
  const configs: Record<string, { bg: string; text: string; icon: typeof ShieldCheck; label: string }> = {
    granted: { bg: "bg-success/10", text: "text-success", icon: ShieldCheck, label: "Consent Granted" },
    pending: { bg: "bg-warning/10", text: "text-warning", icon: ShieldWarning, label: "Consent Pending" },
    revoked: { bg: "bg-destructive/10", text: "text-destructive", icon: ShieldWarning, label: "Consent Revoked" },
    expired: { bg: "bg-secondary", text: "text-secondary-foreground", icon: Shield, label: "Consent Expired" },
  }

  const config = configs[status] || configs.pending
  const Icon = config.icon

  return (
    <div className={`inline-flex items-center gap-2 rounded-full ${config.bg} px-3 py-1.5 text-xs font-medium ${config.text}`}>
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </div>
  )
}

function DPDPStatusIndicator({ status }: { status: string }) {
  const configs: Record<string, { bg: string; text: string; label: string }> = {
    compliant: { bg: "bg-success/10", text: "text-success", label: "DPDP Compliant" },
    non_compliant: { bg: "bg-destructive/10", text: "text-destructive", label: "DPDP Non-Compliant" },
    partial: { bg: "bg-warning/10", text: "text-warning", label: "DPDP Partial" },
  }

  const config = configs[status] || configs.partial

  return (
    <div className={`inline-flex items-center gap-2 rounded-full ${config.bg} px-3 py-1.5 text-xs font-medium ${config.text}`}>
      <FileText className="h-3.5 w-3.5" />
      {config.label}
    </div>
  )
}

function ABDMStatusIndicator({ linked, status }: { linked: boolean; status: string }) {
  if (!linked) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
        <Shield className="h-3.5 w-3.5" />
        ABDM Not Linked
      </div>
    )
  }

  const configs: Record<string, { bg: string; text: string; label: string }> = {
    active: { bg: "bg-success/10", text: "text-success", label: "ABDM Active" },
    inactive: { bg: "bg-secondary", text: "text-secondary-foreground", label: "ABDM Inactive" },
    pending: { bg: "bg-warning/10", text: "text-warning", label: "ABDM Pending" },
  }

  const config = configs[status] || configs.inactive

  return (
    <div className={`inline-flex items-center gap-2 rounded-full ${config.bg} px-3 py-1.5 text-xs font-medium ${config.text}`}>
      <ShieldCheck className="h-3.5 w-3.5" />
      {config.label}
    </div>
  )
}

function buildSuggestedPrompts(context: ProviderComplianceCopilotContext) {
  const patientName = context.patientName ?? "this patient"

  return [
    `Show consent history for ${patientName}.`,
    `Check DPDP compliance status for ${patientName}.`,
    `Verify ABDM integration status for ${patientName}.`,
  ]
}

export function ProviderComplianceCopilotSidebar({
  context,
  onClose,
}: ProviderComplianceCopilotSidebarProps) {
  const { complianceData, isLoading, error } = context
  const suggestedPrompts = buildSuggestedPrompts(context)

  return (
    <div
      data-testid="provider-compliance-copilot-sidebar"
      className="flex h-full flex-col bg-background"
    >
      <div className="border-b border-border px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-chart-3/20 bg-chart-3/10 px-3 py-1 text-xs font-medium text-chart-3">
              <Shield className="h-3.5 w-3.5" />
              Compliance copilot
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Patient compliance overview</h2>
              <p className="text-sm text-muted-foreground">
                {sourceLabels[context.source]} • View consent, DPDP, and ABDM status
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close compliance copilot"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-6">
        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <UserRound className="h-4 w-4 text-muted-foreground" />
            Patient context
          </div>

          <div
            data-testid="provider-compliance-copilot-patient"
            className="rounded-2xl border border-border/70 bg-muted/40 p-4"
          >
            <p className="text-base font-semibold text-foreground">
              {context.patientName ?? "No patient selected"}
            </p>
            {context.patientId ? (
              <p className="mt-1 text-xs text-muted-foreground font-mono">{context.patientId}</p>
            ) : null}
          </div>
        </section>

        {isLoading ? (
          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
            <p className="text-sm text-muted-foreground">Loading compliance data...</p>
            <div className="h-20 bg-muted/50 rounded-lg animate-pulse" />
          </section>
        ) : error ? (
          <section className="flex flex-col gap-3 rounded-2xl border border-destructive/20 bg-destructive/10 p-5 shadow-soft">
            <div className="flex items-center gap-2 text-sm font-medium text-destructive">
              <AlertCircle className="h-4 w-4" />
              Error loading compliance data
            </div>
            <p className="text-sm text-destructive/90">{error}</p>
          </section>
        ) : complianceData ? (
          <>
            <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                Consent status
              </div>
              <div className="flex flex-wrap gap-2">
                <ConsentStatusBadge status={complianceData.consent.status} />
              </div>
              {complianceData.consent.date ? (
                <p className="text-xs text-muted-foreground">
                  Last updated: {new Date(complianceData.consent.date).toLocaleDateString()}
                </p>
              ) : null}
              {complianceData.consent.purpose ? (
                <p className="text-xs text-muted-foreground">
                  Purpose: {complianceData.consent.purpose}
                </p>
              ) : null}
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <FileText className="h-4 w-4 text-muted-foreground" />
                DPDP Compliance
              </div>
              <div className="flex flex-wrap gap-2">
                <DPDPStatusIndicator status={complianceData.dpdp.overall_status} />
              </div>
              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                <p>Data retention: {complianceData.dpdp.retention_compliant ? "Compliant" : "Review needed"}</p>
                <p>Access logs: {complianceData.dpdp.access_logs_available ? "Available" : "Not available"}</p>
              </div>
              {complianceData.dpdp.findings && complianceData.dpdp.findings.length > 0 ? (
                <div className="rounded-xl border border-warning/20 bg-warning/10 p-3">
                  <p className="mb-1 text-xs font-medium text-warning-foreground">Findings:</p>
                  <ul className="list-inside list-disc text-xs text-warning-foreground/90">
                    {complianceData.dpdp.findings.map((finding, idx) => (
                      <li key={idx}>{finding}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Shield className="h-4 w-4 text-muted-foreground" />
                ABDM Status
              </div>
              <div className="flex flex-wrap gap-2">
                <ABDMStatusIndicator 
                  linked={complianceData.abdm.health_id_linked} 
                  status={complianceData.abdm.consent_manager_status} 
                />
              </div>
              {complianceData.abdm.health_id_linked ? (
                <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                  <p>Health ID: {complianceData.abdm.health_id}</p>
                  {complianceData.abdm.linkage_date ? (
                    <p>Linked: {new Date(complianceData.abdm.linkage_date).toLocaleDateString()}</p>
                  ) : null}
                  <p>FHIR compliant: {complianceData.abdm.fhir_compliant ? "Yes" : "No"}</p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Patient has not linked their ABDM Health ID yet.
                </p>
              )}
            </section>
          </>
        ) : (
          <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
            <p className="text-sm text-muted-foreground">
              Select a patient to view their compliance status including consent, DPDP compliance, and ABDM integration.
            </p>
          </section>
        )}

        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <FileText className="h-4 w-4 text-muted-foreground" />
            Suggested queries
          </div>
          <div className="flex flex-col gap-3">
            {suggestedPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="rounded-2xl border border-border bg-background px-4 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted"
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-info/20 bg-info/10 p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-info-foreground">
            <Shield className="h-4 w-4" />
            Compliance notice
          </div>
          <div className="grid gap-2 text-sm text-info-foreground/90">
            <p>This compliance overview is for informational purposes only.</p>
            <p>For detailed compliance questions or DPDP-related requests, please contact your compliance officer.</p>
          </div>
        </section>
      </div>
    </div>
  )
}
