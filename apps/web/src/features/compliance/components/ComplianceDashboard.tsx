"use client"

import { useEffect, useState } from "react"
import { Shield, FileText, Users, Activity, Bell, CheckCircle2 as CheckCircle, Calendar } from "@/components/icons/phosphor"
import { trpc } from "@/lib/trpc/react"
import { DPDPMetricsPanel } from "./DPDPMetricsPanel"
import { ABDMStatusPanel } from "./ABDMStatusPanel"
import { AuditReportGenerator } from "./AuditReportGenerator"
import { AlertConfiguration } from "./AlertConfiguration"
import { ScheduleManager } from "./ScheduleManager"
import { ScheduledReports } from "./ScheduledReports"
import type { TenantComplianceOverview, AuditHistoryEntry } from "@/lib/compliance/admin-service"

export function ComplianceDashboard() {
  const [overview, setOverview] = useState<TenantComplianceOverview | null>(null)
  const [auditHistory, setAuditHistory] = useState<AuditHistoryEntry[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [showConfig, setShowConfig] = useState(false)
  const [showScheduler, setShowConfigScheduler] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)     

  const tenantOverviewQuery = trpc.compliance.tenantOverview.useQuery({})
  const auditHistoryQuery = trpc.compliance.auditHistory.useQuery({ limit: 5, offset: 0 })
  const alertsQuery = trpc.compliance.alerts.useQuery({ isResolved: false }, {
    refetchInterval: 60000
  })
  const resolveAlertMutation = trpc.compliance.resolveAlert.useMutation()

  useEffect(() => {
    if (tenantOverviewQuery.data) {
      setOverview(tenantOverviewQuery.data.data)
    }
    if (tenantOverviewQuery.error) {
      setError(tenantOverviewQuery.error.message)
    }
    setIsLoading(tenantOverviewQuery.isLoading)
  }, [tenantOverviewQuery.data, tenantOverviewQuery.error, tenantOverviewQuery.isLoading])

  useEffect(() => {
    if (auditHistoryQuery.data) {
      setAuditHistory(auditHistoryQuery.data.data)
    }
  }, [auditHistoryQuery.data])

  useEffect(() => {
    if (alertsQuery.data) {
      setAlerts(alertsQuery.data.data)
    }
  }, [alertsQuery.data])

  const handleResolveAlert = async (alertId: string) => {     
    await resolveAlertMutation.mutateAsync({ alertId })       
    alertsQuery.refetch()
  }

  const refresh = () => {
    tenantOverviewQuery.refetch()
    auditHistoryQuery.refetch()
    alertsQuery.refetch()
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-muted rounded-xl animate-pulse" />
          <div className="h-80 bg-muted rounded-xl animate-pulse" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="text-lg font-semibold text-red-800 mb-2">Error loading compliance data</h2>
        <p className="text-sm text-red-700">{error}</p>       
      </div>
    )
  }

  if (!overview) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="text-muted-foreground">No compliance data available.</p>
      </div>
    )
  }

  const scoreColor = overview.overall_score >= 80 ? 'text-emerald-600' :
                     overview.overall_score >= 50 ? 'text-amber-600' : 'text-red-600'
  const scoreBg = overview.overall_score >= 80 ? 'bg-emerald-50' :
                  overview.overall_score >= 50 ? 'bg-amber-50' : 'bg-red-50'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Compliance Dashboard</h1>
          <p className="text-sm text-muted-foreground">       
            Monitor DPDP compliance, ABDM integration, and consent status
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowConfigScheduler(!showScheduler)}
            className="px-4 py-2 bg-background border border-border rounded-xl text-sm font-medium hover:bg-muted transition-colors flex items-center gap-2"
          >
            <Calendar className="h-4 w-4" />
            {showScheduler ? "Hide Scheduler" : "Manage Schedules"}
          </button>
          <div className={`${scoreBg} rounded-xl px-4 py-2 flex items-center gap-3`}>
            <Shield className={`h-5 w-5 ${scoreColor}`} />    
            <div>
              <p className="text-xs text-muted-foreground">Overall Score</p>
              <p className={`text-lg font-bold ${scoreColor}`}>{overview.overall_score}%</p>
            </div>
          </div>
        </div>
      </div>

      {showScheduler && (
        <div className="grid grid-cols-1 gap-6 animate-in fade-in slide-in-from-top-4 duration-300">
          <ScheduleManager />
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Users className="h-4 w-4" />
            <span className="text-xs font-medium">Total Patients</span>
          </div>
          <p className="text-2xl font-bold">{overview.consent_stats.total_patients}</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <FileText className="h-4 w-4" />
            <span className="text-xs font-medium">Consent Rate</span>
          </div>
          <p className="text-2xl font-bold">{overview.consent_stats.collection_rate}%</p>
          <p className="text-xs text-muted-foreground">       
            {overview.consent_stats.consent_granted} granted / {overview.consent_stats.consent_pending} pending
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Shield className="h-4 w-4" />
            <span className="text-xs font-medium">DPDP Compliance</span>
          </div>
          <p className="text-2xl font-bold">{overview.dpdp_metrics.compliance_rate}%</p>
          <p className="text-xs text-muted-foreground">       
            {overview.dpdp_metrics.overall_status}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Activity className="h-4 w-4" />
            <span className="text-xs font-medium">ABDM Linkage</span>
          </div>
          <p className="text-2xl font-bold">{overview.abdm_metrics.linkage_rate}%</p>
          <p className="text-xs text-muted-foreground">       
            {overview.abdm_metrics.health_id_linked} linked   
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"> 
        <DPDPMetricsPanel
          metrics={overview.dpdp_metrics}
          totalPatients={overview.consent_stats.total_patients}
        />
        <ABDMStatusPanel metrics={overview.abdm_metrics} />   
      </div>

      {/* Alerts and Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"> 
        {/* Active Alerts */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Bell className="h-4 w-4 text-muted-foreground" />
              Active Compliance Alerts
              {alerts.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-red-100 text-red-700 rounded-full text-[10px] font-bold">
                  {alerts.length}
                </span>
              )}
            </div>
            <button
              onClick={() => setShowConfig(!showConfig)}      
              className="text-xs text-primary hover:underline font-medium"
            >
              {showConfig ? "Hide Config" : "Configure Alerts"}
            </button>
          </div>

          {showConfig ? (
            <AlertConfiguration />
          ) : alerts.length === 0 ? (
            <div className="py-8 text-center">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 mb-2">
                <CheckCircle className="h-6 w-6" />
              </div>
              <p className="text-sm text-muted-foreground">No active compliance alerts.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {alerts.map((alert) => (
                <div key={alert.id} className={`p-3 rounded-xl border border-border flex items-start justify-between gap-3 ${
                  alert.severity === 'critical' ? 'bg-red-50/30' :
                  alert.severity === 'warning' ? 'bg-amber-50/30' : 'bg-blue-50/30'
                }`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`h-2 w-2 rounded-full ${
                        alert.severity === 'critical' ? 'bg-red-500' :
                        alert.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                      }`} />
                      <p className="text-sm font-semibold text-foreground">{alert.title}</p>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{alert.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-2">
                      {new Date(alert.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleResolveAlert(alert.id)}
                    className="p-1.5 text-muted-foreground hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    title="Mark as Resolved"
                  >
                    <CheckCircle className="h-4 w-4" />       
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <AuditReportGenerator />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"> 
        <ScheduledReports />

        {/* Recent Audit History */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
            <FileText className="h-4 w-4 text-muted-foreground" />
            Recent Audit History
          </div>

          {auditHistory.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audits run yet.</p>
          ) : (
            <div className="space-y-3">
              {auditHistory.map((audit) => (
                <div key={audit.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium capitalize">{audit.audit_type} Audit</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(audit.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      audit.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                      audit.status === 'failed' ? 'bg-red-100 text-red-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {audit.status}
                    </span>
                    <p className="text-xs text-muted-foreground mt-1">
                      {audit.findings_count} findings
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
