"use client"

import { Shield, Users, Link2, Activity } from "@/components/icons/phosphor"

interface ABDMStatusPanelProps {
  metrics: {
    total_patients: number
    health_id_linked: number
    fhir_compliant: number
    linkage_rate: number
  }
}

export function ABDMStatusPanel({ metrics }: ABDMStatusPanelProps) {
  const unlinkedCount = metrics.total_patients - metrics.health_id_linked

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
        <Shield className="h-4 w-4 text-muted-foreground" />
        ABDM Integration
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="rounded-xl bg-muted/50 p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
            <Link2 className="h-3.5 w-3.5" />
            <span className="text-xs">Linked</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{metrics.health_id_linked}</p>
          <p className="text-xs text-muted-foreground">patients</p>
        </div>

        <div className="rounded-xl bg-muted/50 p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
            <Users className="h-3.5 w-3.5" />
            <span className="text-xs">Unlinked</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{unlinkedCount}</p>
          <p className="text-xs text-muted-foreground">patients</p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Linkage Rate</span>
          <span className="text-sm font-semibold">{metrics.linkage_rate}%</span>
        </div>
        
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className={`h-2 rounded-full ${
              metrics.linkage_rate >= 80 ? 'bg-success' : 
              metrics.linkage_rate >= 50 ? 'bg-warning' : 'bg-destructive'
            }`}
            style={{ width: `${metrics.linkage_rate}%` }}
          />
        </div>

        <div className="flex justify-between items-center pt-2">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Activity className="h-3.5 w-3.5" />
            <span>FHIR Compliant</span>
          </div>
          <span className="text-sm font-medium">{metrics.fhir_compliant}</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Ayushman Bharat Digital Mission (ABDM) Health ID linkage and FHIR compliance status.
        </p>
      </div>
    </div>
  )
}
