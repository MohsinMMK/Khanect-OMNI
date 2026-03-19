"use client"

import {
  AlertCircle,
  Brain,
  CheckCircle2,
  CreditCardIcon,
  DollarSign,
  FileText,
  Shield,
  Sparkles,
  X,
} from "@/components/icons/phosphor"
import type { StaffBillingCopilotContext } from "@/components/shared/layout/RightSidebarDrawer"
import { Button } from "@/components/ui/button"

interface StaffBillingCopilotSidebarProps {
  context: StaffBillingCopilotContext
  onClose: () => void
}

const sourceLabels: Record<StaffBillingCopilotContext["source"], string> = {
  "patient-search": "Patient search preload",
  "billing-dashboard": "Billing dashboard preload",
}

function formatCurrency(amount: number, currency: string = "INR"): string {
  const rupees = amount / 100
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency,
  }).format(rupees)
}

function buildSuggestedPrompts(context: StaffBillingCopilotContext) {
  const patientName = context.patientName ?? "this patient"

  return [
    `Create a new invoice for ${patientName} for today's services.`,
    `Process a payment for ${patientName}'s pending balance.`,
    `Verify insurance coverage for ${patientName} before the procedure.`,
  ]
}

export function StaffBillingCopilotSidebar({
  context,
  onClose,
}: StaffBillingCopilotSidebarProps) {
  const suggestedPrompts = buildSuggestedPrompts(context)
  const hasOutstandingBalance = (context.balanceDue ?? 0) > 0

  return (
    <div
      data-testid="staff-billing-copilot-sidebar"
      className="flex h-full flex-col bg-background"
    >
      <div className="border-b border-border px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
              <Sparkles className="h-3.5 w-3.5" />
              Billing copilot
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Billing operations support</h2>
              <p className="text-sm text-muted-foreground">
                {sourceLabels[context.source]} loaded into the billing workspace sidebar.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close billing copilot"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-6">
        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            Patient billing context
          </div>

          <div
            data-testid="staff-billing-copilot-patient"
            className="rounded-2xl border border-border/70 bg-muted/40 p-4"
          >
            <p className="text-base font-semibold text-foreground">
              {context.patientName ?? "No patient preloaded"}
            </p>
            {context.patientId ? (
              <p className="mt-1 text-xs text-muted-foreground">ID: {context.patientId}</p>
            ) : null}

            {context.balanceDue !== undefined ? (
              <div className="mt-3 flex items-center justify-between rounded-lg bg-background p-3">
                <span className="text-sm text-muted-foreground">Current balance</span>
                <span
                  className={`text-base font-semibold ${
                    hasOutstandingBalance ? "text-amber-600" : "text-emerald-600"
                  }`}
                >
                  {formatCurrency(context.balanceDue, context.currency)}
                </span>
              </div>
            ) : null}

            {context.insuranceStatus ? (
              <div className="mt-2 flex items-center gap-2 text-xs">
                <Shield className="h-3.5 w-3.5 text-sky-500" />
                <span className="text-muted-foreground">Insurance:</span>
                <span
                  className={`font-medium ${
                    context.insuranceStatus === "verified"
                      ? "text-emerald-600"
                      : context.insuranceStatus === "pending"
                        ? "text-amber-600"
                        : "text-red-600"
                  }`}
                >
                  {context.insuranceStatus.charAt(0).toUpperCase() +
                    context.insuranceStatus.slice(1)}
                </span>
              </div>
            ) : null}
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CreditCardIcon className="h-4 w-4 text-muted-foreground" />
            Quick actions
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              data-testid="create-invoice-button"
              className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100">
                <FileText className="h-4 w-4 text-sky-600" />
              </div>
              <div className="flex flex-col">
                <span className="font-medium">Create invoice</span>
                <span className="text-xs text-muted-foreground">Generate new invoice for patient</span>
              </div>
            </button>

            <button
              type="button"
              data-testid="process-payment-button"
              disabled={!hasOutstandingBalance}
              className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                <CreditCardIcon className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="flex flex-col">
                <span className="font-medium">Process payment</span>
                <span className="text-xs text-muted-foreground">Record payment against balance</span>
              </div>
            </button>

            <button
              type="button"
              data-testid="verify-insurance-button"
              className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100">
                <CheckCircle2 className="h-4 w-4 text-violet-600" />
              </div>
              <div className="flex flex-col">
                <span className="font-medium">Verify insurance</span>
                <span className="text-xs text-muted-foreground">Check coverage and eligibility</span>
              </div>
            </button>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Brain className="h-4 w-4 text-muted-foreground" />
            Prepared context
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            {context.summary ??
              "Open the billing copilot from the patient search or billing dashboard to preload patient billing details, outstanding balances, and insurance status."}
          </p>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <FileText className="h-4 w-4 text-muted-foreground" />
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

        <section className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-amber-800">
            <AlertCircle className="h-4 w-4" />
            Billing guardrails
          </div>
          <div className="grid gap-2 text-sm text-amber-900">
            <p>Use the copilot for invoice creation, payment processing, and insurance verification.</p>
            <p>All financial transactions require confirmation and are logged for audit purposes.</p>
          </div>
        </section>
      </div>
    </div>
  )
}
