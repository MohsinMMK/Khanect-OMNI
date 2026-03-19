"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { Calendar, CreditCardIcon, Shield, Sparkles } from "@/components/icons/phosphor"
import { ProviderClinicalCopilotSidebar } from "@/features/provider/components/ProviderClinicalCopilotSidebar"
import { ProviderComplianceCopilotSidebar, type ProviderComplianceCopilotContext } from "@/features/provider/components/ProviderComplianceCopilotSidebar"
import { StaffBillingCopilotSidebar } from "@/features/staff/components/StaffBillingCopilotSidebar"
import { cn } from "@/lib/utils"
import { CalendarSidebar } from "./CalendarSidebar"

export type PersonaType = "admin" | "provider" | "facilities" | "fulfillment"
export type RightSidebarPanel = "calendar" | "clinical-copilot" | "billing-copilot" | "compliance-copilot"
export type ProviderClinicalCopilotSource = "worklist" | "patient-detail"
export type StaffBillingCopilotSource = "patient-search" | "billing-dashboard"

export interface ProviderClinicalCopilotContext {
  source: ProviderClinicalCopilotSource
  patientId?: string
  patientName?: string
  visitLabel?: string
  priority?: string
  summary?: string
  conditions?: string[]
  profileHref?: string
}

export interface StaffBillingCopilotContext {
  source: StaffBillingCopilotSource
  patientId?: string
  patientName?: string
  balanceDue?: number
  currency?: string
  insuranceStatus?: "verified" | "pending" | "unverified"
  summary?: string
}

export type ProviderComplianceCopilotSource = "patient-detail" | "provider-dashboard"

interface RightSidebarDrawerProps {
  persona: PersonaType
}

interface RightSidebarDrawerState {
  isOpen: boolean
  panel: RightSidebarPanel
  clinicalContext: ProviderClinicalCopilotContext | null
  billingContext: StaffBillingCopilotContext | null
  complianceContext: ProviderComplianceCopilotContext | null
}

interface RightSidebarDrawerContextValue {
  state: RightSidebarDrawerState
  openCalendar: () => void
  toggleCalendar: () => void
  openClinicalCopilot: (context: ProviderClinicalCopilotContext) => void
  toggleClinicalCopilot: (context?: ProviderClinicalCopilotContext) => void
  openBillingCopilot: (context: StaffBillingCopilotContext) => void
  toggleBillingCopilot: (context?: StaffBillingCopilotContext) => void
  openComplianceCopilot: (context: ProviderComplianceCopilotContext) => void
  toggleComplianceCopilot: (context?: ProviderComplianceCopilotContext) => void
  closeDrawer: () => void
}

const DEFAULT_PROVIDER_CLINICAL_COPILOT_CONTEXT: ProviderClinicalCopilotContext = {
  source: "worklist",
  summary:
    "Open the clinical copilot from the worklist or a patient detail page to preload patient-specific context.",
}

const DEFAULT_STAFF_BILLING_COPILOT_CONTEXT: StaffBillingCopilotContext = {
  source: "billing-dashboard",
  summary:
    "Open the billing copilot from the patient search or billing dashboard to preload patient billing details.",
}

const DEFAULT_PROVIDER_COMPLIANCE_COPILOT_CONTEXT: ProviderComplianceCopilotContext = {
  source: "provider-dashboard",
}

const RightSidebarDrawerContext = createContext<RightSidebarDrawerContextValue | null>(null)

export function RightSidebarDrawerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RightSidebarDrawerState>({
    isOpen: false,
    panel: "calendar",
    clinicalContext: null,
    billingContext: null,
    complianceContext: null,
  })

  const openCalendar = () => {
    setState((current) => ({
      ...current,
      isOpen: true,
      panel: "calendar",
    }))
  }

  const toggleCalendar = () => {
    setState((current) => {
      if (current.isOpen && current.panel === "calendar") {
        return {
          ...current,
          isOpen: false,
        }
      }

      return {
        ...current,
        isOpen: true,
        panel: "calendar",
      }
    })
  }

  const openClinicalCopilot = (context: ProviderClinicalCopilotContext) => {
    setState({
      isOpen: true,
      panel: "clinical-copilot",
      clinicalContext: context,
      billingContext: null,
      complianceContext: null,
    })
  }

  const toggleClinicalCopilot = (context?: ProviderClinicalCopilotContext) => {
    setState((current) => {
      const nextClinicalContext =
        context ?? current.clinicalContext ?? DEFAULT_PROVIDER_CLINICAL_COPILOT_CONTEXT

      if (current.isOpen && current.panel === "clinical-copilot") {
        return {
          ...current,
          isOpen: false,
          clinicalContext: nextClinicalContext,
        }
      }

      return {
        ...current,
        isOpen: true,
        panel: "clinical-copilot",
        clinicalContext: nextClinicalContext,
      }
    })
  }

  const openBillingCopilot = (context: StaffBillingCopilotContext) => {
    setState({
      isOpen: true,
      panel: "billing-copilot",
      clinicalContext: null,
      billingContext: context,
      complianceContext: null,
    })
  }

  const toggleBillingCopilot = (context?: StaffBillingCopilotContext) => {
    setState((current) => {
      const nextBillingContext =
        context ?? current.billingContext ?? DEFAULT_STAFF_BILLING_COPILOT_CONTEXT

      if (current.isOpen && current.panel === "billing-copilot") {
        return {
          ...current,
          isOpen: false,
          billingContext: nextBillingContext,
        }
      }

      return {
        ...current,
        isOpen: true,
        panel: "billing-copilot",
        billingContext: nextBillingContext,
      }
    })
  }

  const openComplianceCopilot = (context: ProviderComplianceCopilotContext) => {
    setState({
      isOpen: true,
      panel: "compliance-copilot",
      clinicalContext: null,
      billingContext: null,
      complianceContext: context,
    })
  }

  const toggleComplianceCopilot = (context?: ProviderComplianceCopilotContext) => {
    setState((current) => {
      const nextComplianceContext =
        context ?? current.complianceContext ?? DEFAULT_PROVIDER_COMPLIANCE_COPILOT_CONTEXT

      if (current.isOpen && current.panel === "compliance-copilot") {
        return {
          ...current,
          isOpen: false,
          complianceContext: nextComplianceContext,
        }
      }

      return {
        ...current,
        isOpen: true,
        panel: "compliance-copilot",
        complianceContext: nextComplianceContext,
      }
    })
  }

  const closeDrawer = () => {
    setState((current) => ({
      ...current,
      isOpen: false,
    }))
  }

  return (
    <RightSidebarDrawerContext.Provider
      value={{
        state,
        openCalendar,
        toggleCalendar,
        openClinicalCopilot,
        toggleClinicalCopilot,
        openBillingCopilot,
        toggleBillingCopilot,
        openComplianceCopilot,
        toggleComplianceCopilot,
        closeDrawer,
      }}
    >
      {children}
    </RightSidebarDrawerContext.Provider>
  )
}

export function useRightSidebarDrawer() {
  const context = useContext(RightSidebarDrawerContext)

  if (!context) {
    throw new Error("useRightSidebarDrawer must be used within RightSidebarDrawerProvider")
  }

  return context
}

export function RightSidebarDrawer({ persona }: RightSidebarDrawerProps) {
  const { state, toggleCalendar, toggleClinicalCopilot, toggleBillingCopilot, toggleComplianceCopilot, closeDrawer } = useRightSidebarDrawer()
  const isCalendarActive = state.isOpen && state.panel === "calendar"
  const isClinicalCopilotActive = state.isOpen && state.panel === "clinical-copilot"
  const isBillingCopilotActive = state.isOpen && state.panel === "billing-copilot"
  const isComplianceCopilotActive = state.isOpen && state.panel === "compliance-copilot"
  const clinicalContext = state.clinicalContext ?? DEFAULT_PROVIDER_CLINICAL_COPILOT_CONTEXT
  const billingContext = state.billingContext ?? DEFAULT_STAFF_BILLING_COPILOT_CONTEXT
  const complianceContext = state.complianceContext ?? DEFAULT_PROVIDER_COMPLIANCE_COPILOT_CONTEXT

  return (
    <>
      <div
        className={cn(
          "fixed right-0 top-16 bottom-0 z-50",
          "w-12",
          "bg-background/80 backdrop-blur-sm",
          "border-l border-border/50",
          "flex flex-col items-center gap-3 pt-4"
        )}
      >
        <button
          type="button"
          onClick={toggleCalendar}
          aria-pressed={isCalendarActive}
          className={cn(
            "flex items-center justify-center",
            "h-8 w-8 rounded-md",
            "transition-colors",
            isCalendarActive
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
          title={isCalendarActive ? "Close calendar" : "Open calendar"}
        >
          <Calendar className="h-4 w-4" />
        </button>

        {persona === "provider" ? (
          <button
            type="button"
            onClick={() => toggleClinicalCopilot()}
            aria-pressed={isClinicalCopilotActive}
            className={cn(
              "flex items-center justify-center",
              "h-8 w-8 rounded-md",
              "transition-colors",
              isClinicalCopilotActive
                ? "bg-emerald-100 text-emerald-700"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            title={isClinicalCopilotActive ? "Close clinical copilot" : "Open clinical copilot"}
          >
            <Sparkles className="h-4 w-4" />
          </button>
        ) : null}

        {persona === "admin" || persona === "fulfillment" ? (
          <button
            type="button"
            onClick={() => toggleBillingCopilot()}
            aria-pressed={isBillingCopilotActive}
            className={cn(
              "flex items-center justify-center",
              "h-8 w-8 rounded-md",
              "transition-colors",
              isBillingCopilotActive
                ? "bg-sky-100 text-sky-700"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            title={isBillingCopilotActive ? "Close billing copilot" : "Open billing copilot"}
          >
            <CreditCardIcon className="h-4 w-4" />
          </button>
        ) : null}

        {persona === "provider" ? (
          <button
            type="button"
            onClick={() => toggleComplianceCopilot()}
            aria-pressed={isComplianceCopilotActive}
            className={cn(
              "flex items-center justify-center",
              "h-8 w-8 rounded-md",
              "transition-colors",
              isComplianceCopilotActive
                ? "bg-indigo-100 text-indigo-700"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            title={isComplianceCopilotActive ? "Close compliance copilot" : "Open compliance copilot"}
          >
            <Shield className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div
        className={cn(
          "fixed top-20 bottom-4 z-40",
          "w-[480px] overflow-hidden rounded-xl border bg-background shadow-2xl",
          "transition-all duration-200 ease-in-out",
          state.isOpen ? "right-14 visible opacity-100" : "right-12 invisible opacity-0"
        )}
      >
        <div className="h-full w-full">
          {persona === "provider" && isClinicalCopilotActive ? (
            <ProviderClinicalCopilotSidebar context={clinicalContext} onClose={closeDrawer} />
          ) : persona === "provider" && isComplianceCopilotActive ? (
            <ProviderComplianceCopilotSidebar context={complianceContext} onClose={closeDrawer} />
          ) : (persona === "admin" || persona === "fulfillment") && isBillingCopilotActive ? (
            <StaffBillingCopilotSidebar context={billingContext} onClose={closeDrawer} />
          ) : (
            <CalendarSidebar persona={persona} />
          )}
        </div>
      </div>
    </>
  )
}
