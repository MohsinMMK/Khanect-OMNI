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
} from "@/components/icons/phosphor"
import type { StaffBillingCopilotContext } from "@/components/shared/layout/RightSidebarDrawer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface StaffBillingCopilotSidebarProps {
  context: StaffBillingCopilotContext
  onClose?: () => void // Kept for interface compatibility, though we removed the close button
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
}: StaffBillingCopilotSidebarProps) {
  const suggestedPrompts = buildSuggestedPrompts(context)
  const hasOutstandingBalance = (context.balanceDue ?? 0) > 0

  const handleAction = (actionName: string) => {
    toast.success(`Action initiated: ${actionName}`, {
      description: "This feature will be connected to the AI agent in a future update."
    })
  }

  return (
    <div
      data-testid="staff-billing-copilot-sidebar"
      className="flex h-full flex-col bg-background"
    >
      <div className="border-b px-6 py-5">
        <div className="flex flex-col gap-3">
          <Badge 
            variant="secondary" 
            className="w-fit border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-50 dark:border-sky-900 dark:bg-sky-900/30 dark:text-sky-300"
          >
            <Sparkles data-icon="inline-start" className="size-3.5" />
            Billing copilot
          </Badge>
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Billing operations support</h2>
            <p className="text-sm text-muted-foreground">
              {sourceLabels[context.source]} loaded into the billing workspace.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-5 p-6">
          {/* Patient Billing Context */}
          <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground">
              <DollarSign className="size-4 text-muted-foreground" />
              Patient billing context
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              data-testid="staff-billing-copilot-patient"
              className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4"
            >
              <div>
                <p className="font-medium text-foreground">
                  {context.patientName ?? "No patient preloaded"}
                </p>
                {context.patientId ? (
                  <p className="text-xs text-muted-foreground">ID: {context.patientId}</p>
                ) : null}
              </div>

              {context.balanceDue !== undefined ? (
                <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2 shadow-sm">
                  <span className="text-sm text-muted-foreground">Current balance</span>
                  <span
                    className={`font-semibold tracking-tight ${
                      hasOutstandingBalance ? "text-destructive" : "text-emerald-600 dark:text-emerald-500"
                    }`}
                  >
                    {formatCurrency(context.balanceDue, context.currency)}
                  </span>
                </div>
              ) : null}

              {context.insuranceStatus ? (
                <div className="flex items-center gap-2 pt-1">
                  <Shield className="size-4 text-sky-500" />
                  <span className="text-xs text-muted-foreground">Insurance:</span>
                  <Badge
                    variant="outline"
                    className={
                      context.insuranceStatus === "verified"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : context.insuranceStatus === "pending"
                          ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-900/30 dark:text-amber-400"
                          : "border-destructive/30 bg-destructive/10 text-destructive"
                    }
                  >
                    {context.insuranceStatus.charAt(0).toUpperCase() +
                      context.insuranceStatus.slice(1)}
                  </Badge>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground">
              <CreditCardIcon className="size-4 text-muted-foreground" />
              Quick actions
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleAction("Create invoice")}
              data-testid="create-invoice-button"
              className="group flex w-full items-center gap-3 rounded-lg border bg-card p-3 text-left text-sm transition-all hover:bg-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sky-100 dark:bg-sky-900/40">
                <FileText className="size-4 text-sky-600 dark:text-sky-400" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-medium group-hover:text-accent-foreground">Create invoice</span>
                <span className="text-xs text-muted-foreground">Generate new invoice for patient</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleAction("Process payment")}
              data-testid="process-payment-button"
              disabled={!hasOutstandingBalance}
              className="group flex w-full items-center gap-3 rounded-lg border bg-card p-3 text-left text-sm transition-all hover:bg-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-emerald-100 dark:bg-emerald-900/40">
                <CreditCardIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-medium group-hover:text-accent-foreground">Process payment</span>
                <span className="text-xs text-muted-foreground">Record payment against balance</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleAction("Verify insurance")}
              data-testid="verify-insurance-button"
              className="group flex w-full items-center gap-3 rounded-lg border bg-card p-3 text-left text-sm transition-all hover:bg-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-violet-100 dark:bg-violet-900/40">
                <CheckCircle2 className="size-4 text-violet-600 dark:text-violet-400" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-medium group-hover:text-accent-foreground">Verify insurance</span>
                <span className="text-xs text-muted-foreground">Check coverage and eligibility</span>
              </div>
            </button>
          </CardContent>
        </Card>

        {/* Prepared Context */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Brain className="size-4 text-muted-foreground" />
              Prepared context
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {context.summary ??
                "Open the billing copilot from the patient search or billing dashboard to preload patient billing details, outstanding balances, and insurance status."}
            </p>
          </CardContent>
        </Card>

        {/* Suggested Tasks */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground">
              <FileText className="size-4 text-muted-foreground" />
              Suggested tasks
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {suggestedPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleAction("Suggested prompt")}
                className="rounded-lg border bg-card px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {prompt}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Guardrails */}
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="size-4" />
            Billing guardrails
          </div>
          <div className="mt-2 text-sm leading-relaxed opacity-90">
            <p>Use the copilot for invoice creation, payment processing, and insurance verification.</p>
            <p className="mt-1">All financial transactions require confirmation and are logged for audit purposes.</p>
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}
