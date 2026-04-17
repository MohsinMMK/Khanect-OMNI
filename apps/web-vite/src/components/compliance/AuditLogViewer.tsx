/**
 * Audit Log Viewer — display DPDP audit trail.
 */

import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui"
import { Badge } from "@khanect/ui"
import { useAuditLog } from "@khanect/data-layer"
import type { DataLayerRuntime } from "@khanect/data-layer"
import { ScrollText, Eye, Pencil, Lock, LogIn, LogOut, Download, Shield } from "@/components/icons/phosphor"

const EVENT_ICONS: Record<string, React.ReactNode> = {
  data_access: <Eye className="size-3" />,
  data_modification: <Pencil className="size-3" />,
  consent_change: <Shield className="size-3" />,
  login: <LogIn className="size-3" />,
  logout: <LogOut className="size-3" />,
  export: <Download className="size-3" />,
  anonymization: <Lock className="size-3" />,
}

const EVENT_LABELS: Record<string, string> = {
  data_access: "Data Access",
  data_modification: "Data Modified",
  consent_change: "Consent Changed",
  login: "Login",
  logout: "Logout",
  export: "Export",
  anonymization: "Anonymization",
}

interface AuditLogViewerProps {
  runtime: DataLayerRuntime
}

export function AuditLogViewer({ runtime }: AuditLogViewerProps) {
  const { data } = useAuditLog(runtime)
  const entries = data?.entries ?? []

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ScrollText className="size-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Audit Log</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No audit entries found.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-lg border p-3"
              >
                <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  {EVENT_ICONS[entry.event_type] ?? <Eye className="size-3" />}
                </div>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">
                      {EVENT_LABELS[entry.event_type] ?? entry.event_type}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {entry.action}
                    </Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    {entry.resource_type}
                    {entry.resource_id && ` · ${entry.resource_id.slice(0, 8)}...`}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {new Date(entry.created_at).toLocaleString("en-IN")}
                    {entry.ip_address && ` · ${entry.ip_address}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
