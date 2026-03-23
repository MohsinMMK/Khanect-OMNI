"use client"

import { AlertCircle, Brain, ClipboardList, Sparkles, Stethoscope, UserRound, X } from "@/components/icons/phosphor"
import type { ProviderClinicalCopilotContext } from "@/components/shared/layout/RightSidebarDrawer"
import { Button } from "@/components/ui/button"

interface ProviderClinicalCopilotSidebarProps {
  context: ProviderClinicalCopilotContext
  onClose: () => void
}

const sourceLabels: Record<ProviderClinicalCopilotContext["source"], string> = {
  worklist: "Worklist preload",
  "patient-detail": "Patient detail preload",
}

function buildSuggestedPrompts(context: ProviderClinicalCopilotContext) {
  const patientName = context.patientName ?? "this patient"

  return [
    `Summarize the active visit for ${patientName}.`,
    `Review the main clinical risks and next follow-up steps for ${patientName}.`,
    `Draft a concise handoff note for ${patientName} using the current context.`,
  ]
}

export function ProviderClinicalCopilotSidebar({
  context,
  onClose,
}: ProviderClinicalCopilotSidebarProps) {
  const suggestedPrompts = buildSuggestedPrompts(context)

  return (
    <div
      data-testid="provider-clinical-copilot-sidebar"
      className="flex h-full flex-col bg-background"
    >
      <div className="border-b border-border px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Clinical copilot
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Contextual clinical support</h2>
              <p className="text-sm text-muted-foreground">
                {sourceLabels[context.source]} loaded into the provider workspace sidebar.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close clinical copilot"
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
            data-testid="provider-clinical-copilot-patient"
            className="rounded-2xl border border-border/70 bg-muted/40 p-4"
          >
            <p className="text-base font-semibold text-foreground">
              {context.patientName ?? "No patient preloaded"}
            </p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
              {context.patientId ? <span className="rounded-full bg-background px-2 py-1">{context.patientId}</span> : null}
              {context.visitLabel ? <span className="rounded-full bg-background px-2 py-1">{context.visitLabel}</span> : null}
              {context.priority ? <span className="rounded-full bg-background px-2 py-1">{context.priority}</span> : null}
            </div>
            {context.conditions?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {context.conditions.map((condition) => (
                  <span
                    key={condition}
                    className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-foreground"
                  >
                    {condition}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Brain className="h-4 w-4 text-muted-foreground" />
            Prepared context
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            {context.summary ??
              "Open the sidebar from the worklist or a patient record to preload visit details, concerns, and suggested follow-ups."}
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
            Suggested tasks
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

        <section className="flex flex-col gap-3 rounded-2xl border border-warning/20 bg-warning/10 p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-warning-foreground">
            <AlertCircle className="h-4 w-4" />
            Clinical guardrails
          </div>
          <div className="grid gap-2 text-sm text-warning-foreground/90">
            <p>Use the copilot for summaries, follow-up drafting, and context review.</p>
            <p>Medication and diagnosis decisions still require provider judgment and chart verification.</p>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
            Workspace fit
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            This sidebar stays attached to the provider dashboard and patient detail workflow so the clinician does not leave the active chart context.
          </p>
        </section>
      </div>
    </div>
  )
}
