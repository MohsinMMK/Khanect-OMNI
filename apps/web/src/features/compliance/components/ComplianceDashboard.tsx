"use client"

import { useEffect, useState } from "react"
import { Shield, FileText, Users, Activity } from "@/components/icons/phosphor"
import { trpc } from "@/lib/trpc/react"
import { DPDPMetricsPanel } from "./DPDPMetricsPanel"
import { ABDMStatusPanel } from "./ABDMStatusPanel"
import { AuditReportGenerator } from "./AuditReportGenerator"
import type { TenantComplianceOverview, AuditHistoryEntry } from "@/lib/compliance/admin-service"

export function ComplianceDashboard() {
  const [overview, setOverview] = useState<TenantComplianceOverview | null>(null)
  const [auditHistory, setAuditHistory] = useState<AuditHistoryEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const tenantOverviewQuery = trpc.compliance.tenantOverview.useQuery({})
  const auditHistoryQuery = trpc.compliance.auditHistory.useQuery({ limit: 5, offset: 0 })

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

  const refresh = () => {
    tenantOverviewQuery.refetch()
    auditHistoryQuery.refetch()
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
        <div className={`${scoreBg} rounded-xl px-4 py-2 flex items-center gap-3`}>
          <Shield className={`h-5 w-5 ${scoreColor}`} />
          <div>
            <p className="text-xs text-muted-foreground">Overall Score</p>
            <p className={`text-lg font-bold ${scoreColor}`}>{overview.overall_score}%</p>
          </div>
        </div>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AuditReportGenerator />
        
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
