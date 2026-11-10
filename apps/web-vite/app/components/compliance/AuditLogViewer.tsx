/**
 * Audit Log Viewer — display DPDP audit trail.
 */

import {
  Badge,
  Button,
  Card,
  CardAction,
  CardHeader,
  CardPanel,
  CardTitle,
  Empty,
  EmptyDescription,
  Frame,
  FramePanel,
  ToggleGroup,
  ToggleGroupItem,
  toastManager,
} from "@khanect/ui";
import { useAuditLog } from "@khanect/data-layer";
import type { DataLayerRuntime } from "@khanect/data-layer";
import {
  DownloadIcon,
  EyeIcon,
  LockIcon,
  LogInIcon,
  LogOutIcon,
  PencilIcon,
  ScrollTextIcon,
  ShieldIcon,
} from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";
import { useState, useMemo } from "react";

const EVENT_ICONS: Record<string, React.ReactNode> = {
  data_access: <EyeIcon className="size-3" />,
  data_modification: <PencilIcon className="size-3" />,
  consent_change: <ShieldIcon className="size-3" />,
  login: <LogInIcon className="size-3" />,
  logout: <LogOutIcon className="size-3" />,
  export: <DownloadIcon className="size-3" />,
  anonymization: <LockIcon className="size-3" />,
};

const EVENT_LABELS: Record<string, string> = {
  data_access: "Data Access",
  data_modification: "Data Modified",
  consent_change: "Consent Changed",
  login: "Login",
  logout: "Logout",
  export: "Export",
  anonymization: "Anonymization",
};

interface AuditLogViewerProps {
  runtime: DataLayerRuntime;
}

export function AuditLogViewer({ runtime }: AuditLogViewerProps) {
  const { data } = useAuditLog(runtime);
  const entries = data?.entries ?? [];
  const [eventFilter, setEventFilter] = useState<string>("all");

  const eventTypes = useMemo(() => {
    const types = new Set(entries.map((e) => e.event_type));
    return ["all", ...Array.from(types).sort()];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (eventFilter === "all") return entries;
    return entries.filter((e) => e.event_type === eventFilter);
  }, [entries, eventFilter]);

  const handleExport = () => {
    exportToCsv(
      `audit-log-${new Date().toISOString().split("T")[0]}.csv`,
      filteredEntries.map((e) => ({
        id: e.id,
        event_type: e.event_type,
        action: e.action,
        resource_type: e.resource_type,
        resource_id: e.resource_id ?? "",
        created_at: e.created_at,
        ip_address: e.ip_address ?? "",
      })),
      [
        { key: "id", label: "ID" },
        { key: "event_type", label: "Event Type" },
        { key: "action", label: "Action" },
        { key: "resource_type", label: "Resource" },
        { key: "resource_id", label: "Resource ID" },
        { key: "created_at", label: "Timestamp" },
        { key: "ip_address", label: "IP Address" },
      ],
    );
    toastManager.add({
      type: "success",
      title: `Exported ${filteredEntries.length} audit entries`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ScrollTextIcon className="size-4 text-muted-foreground" />
          Audit Log
        </CardTitle>
        {entries.length > 0 && (
          <CardAction>
            <Button variant="outline" size="xs" onClick={handleExport}>
              <DownloadIcon data-icon="inline-start" />
              Export
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardPanel className="flex flex-col gap-3">
        {entries.length > 0 && eventTypes.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Filter</span>
            <ToggleGroup
              aria-label="Filter by event type"
              className="flex-wrap"
              variant="outline"
              size="sm"
              value={[eventFilter]}
              onValueChange={(next) => {
                if (next[0]) setEventFilter(next[0]);
              }}
            >
              {eventTypes.map((t) => (
                <ToggleGroupItem key={t} value={t} className="capitalize">
                  {t.replace(/_/g, " ")}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {eventFilter !== "all" && (
              <Button variant="ghost" size="xs" onClick={() => setEventFilter("all")}>
                Clear
              </Button>
            )}
          </div>
        )}
        {entries.length === 0 ? (
          <Empty className="py-6 md:py-6">
            <EmptyDescription>No audit entries found.</EmptyDescription>
          </Empty>
        ) : filteredEntries.length === 0 ? (
          <Empty className="py-6 md:py-6">
            <EmptyDescription>No audit entries match the selected filter.</EmptyDescription>
          </Empty>
        ) : (
          <Frame>
            {filteredEntries.map((entry) => (
              <FramePanel key={entry.id} className="flex items-start gap-3 p-3">
                <span className="mt-0.5 shrink-0 text-muted-foreground">
                  {EVENT_ICONS[entry.event_type] ?? <EyeIcon className="size-3" />}
                </span>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">
                      {EVENT_LABELS[entry.event_type] ?? entry.event_type}
                    </span>
                    <Badge variant="outline">{entry.action}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {entry.resource_type}
                    {entry.resource_id && ` · ${entry.resource_id.slice(0, 8)}...`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(entry.created_at).toLocaleString("en-IN")}
                    {entry.ip_address && ` · ${entry.ip_address}`}
                  </p>
                </div>
              </FramePanel>
            ))}
          </Frame>
        )}
      </CardPanel>
    </Card>
  );
}
