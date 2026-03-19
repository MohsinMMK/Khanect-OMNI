"use client"

import { useState } from "react"
import { Bell, Shield, Activity, Globe, Check as Save } from "@/components/icons/phosphor"
import { trpc } from "@/lib/trpc/react"

interface AlertConfig {
  consentExpiringDays: number
  dpdpRetentionEnabled: boolean
  abdmLinkageEnabled: boolean
  accessLogGapsEnabled: boolean
  webhookUrl: string
}

export function AlertConfiguration() {
  const [config, setConfig] = useState<AlertConfig>({
    consentExpiringDays: 30,
    dpdpRetentionEnabled: true,
    abdmLinkageEnabled: true,
    accessLogGapsEnabled: true,
    webhookUrl: ""
  })
  const [isSaving, setIsSaving] = useState(false)

  const saveConfigMutation = trpc.compliance.saveAlertConfig.useMutation()

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await saveConfigMutation.mutateAsync(config)
    } catch (err) {
      console.error("Failed to save config:", err)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Bell className="h-4 w-4 text-muted-foreground" />
          Compliance Alert Configuration
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          {isSaving ? "Saving..." : "Save Config"}
        </button>
      </div>

      <div className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <Shield className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Consent Expiry Alerts</p>
                <p className="text-xs text-muted-foreground">Notify when patient consent is about to expire</p>
              </div>
            </div>
            <select 
              value={config.consentExpiringDays}
              onChange={(e) => setConfig({...config, consentExpiringDays: parseInt(e.target.value)})}
              className="bg-background border border-border rounded-md text-xs p-1"
            >
              <option value={7}>7 days before</option>
              <option value={14}>14 days before</option>
              <option value={30}>30 days before</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                <Activity className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium">DPDP Retention Scanning</p>
                <p className="text-xs text-muted-foreground">Alert on data retention policy violations</p>
              </div>
            </div>
            <input 
              type="checkbox" 
              checked={config.dpdpRetentionEnabled}
              onChange={(e) => setConfig({...config, dpdpRetentionEnabled: e.target.checked})}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-purple-50 flex items-center justify-center">
                <Shield className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium">ABDM Linkage Check</p>
                <p className="text-xs text-muted-foreground">Notify for patients missing ABHA linkage</p>
              </div>
            </div>
            <input 
              type="checkbox" 
              checked={config.abdmLinkageEnabled}
              onChange={(e) => setConfig({...config, abdmLinkageEnabled: e.target.checked})}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Webhook Integration</span>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Notification Webhook URL (POST)</label>
            <input 
              type="text" 
              value={config.webhookUrl}
              onChange={(e) => setConfig({...config, webhookUrl: e.target.value})}
              placeholder="https://your-api.com/webhooks/compliance"
              className="w-full bg-background border border-border rounded-lg text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
