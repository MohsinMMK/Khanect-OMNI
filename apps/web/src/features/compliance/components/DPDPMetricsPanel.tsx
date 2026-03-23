"use client"

import { FileText, CheckCircle2, AlertCircle, XCircle } from "@/components/icons/phosphor"

interface DPDPMetricsPanelProps {
  metrics: {
    retention_compliant_count: number
    access_logs_enabled_count: number
    compliance_rate: number
    overall_status: 'compliant' | 'non_compliant' | 'partial'
  }
  totalPatients: number
}

export function DPDPMetricsPanel({ metrics, totalPatients }: DPDPMetricsPanelProps) {
  const statusConfig = {
    compliant: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10', border: 'border-success/20' },
    non_compliant: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/20' },
    partial: { icon: AlertCircle, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20' },
  }

  const config = statusConfig[metrics.overall_status]
  const StatusIcon = config.icon

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
        <FileText className="h-4 w-4 text-muted-foreground" />
        DPDP Compliance
      </div>

      <div className={`rounded-xl ${config.bg} border ${config.border} p-4 mb-4`}>
        <div className="flex items-center gap-2">
          <StatusIcon className={`h-5 w-5 ${config.color}`} />
          <span className={`font-semibold ${config.color}`}>
            {metrics.overall_status === 'compliant' ? 'Compliant' : 
             metrics.overall_status === 'non_compliant' ? 'Non-Compliant' : 'Partial Compliance'}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Compliance Rate</span>
          <span className="text-sm font-semibold">{metrics.compliance_rate}%</span>
        </div>
        
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className={`h-2 rounded-full ${
              metrics.compliance_rate >= 80 ? 'bg-success' : 
              metrics.compliance_rate >= 50 ? 'bg-warning' : 'bg-destructive'
            }`}
            style={{ width: `${metrics.compliance_rate}%` }}
          />
        </div>

        <div className="flex justify-between items-center pt-2">
          <span className="text-sm text-muted-foreground">Retention Compliant</span>
          <span className="text-sm">{metrics.retention_compliant_count} / {totalPatients}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Access Logs Enabled</span>
          <span className="text-sm">{metrics.access_logs_enabled_count} / {totalPatients}</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-muted-foreground">
          DPDP Act 2023 compliance tracking for data retention and access logging.
        </p>
      </div>
    </div>
  )
}
