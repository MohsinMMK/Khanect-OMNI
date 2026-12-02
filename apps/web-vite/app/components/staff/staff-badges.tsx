import type * as React from "react";
import { Badge, cn } from "@khanect/ui";
import {
  BuildingIcon,
  type LucideIcon,
  PackageIcon,
  ShieldIcon,
  StethoscopeIcon,
  UsersIcon,
} from "lucide-react";

/*
 * Shared staff presentation (role badge, status badge, nationality flag, labelled fact), used by
 * the staff card, table and sheets.
 */

const ROLE_CONFIG: Record<string, { icon: LucideIcon; label: string }> = {
  admin: { icon: ShieldIcon, label: "Administrator" },
  provider: { icon: StethoscopeIcon, label: "Healthcare Provider" },
  fulfillment: { icon: PackageIcon, label: "Fulfillment Staff" },
  facilities: { icon: BuildingIcon, label: "Facilities Staff" },
  super_admin: { icon: ShieldIcon, label: "Super Admin" },
};

/** Role as a coss Badge. Super admins keep their red (destructive); every other role is outline. */
export function StaffRoleBadge({ role, label }: { role: string; label?: string }) {
  const key = role.toLowerCase();
  const config = ROLE_CONFIG[key];
  const RoleIcon = config?.icon ?? UsersIcon;
  return (
    <Badge variant={key === "super_admin" ? "destructive" : "outline"}>
      <RoleIcon aria-hidden="true" />
      {label ?? config?.label ?? role.replace(/_/g, " ")}
    </Badge>
  );
}

const STATUS_CONFIG: Record<string, { dot: string; label: string }> = {
  active: { dot: "bg-chart-2", label: "Active" },
  onboarding: { dot: "bg-chart-3", label: "Onboarding" },
  terminated: { dot: "bg-destructive", label: "Terminated" },
};

/** Employment status as an outline coss Badge with a status dot (p-table-4). */
export function StaffStatusBadge({ status }: { status?: string }) {
  const config = STATUS_CONFIG[status || "active"] ?? STATUS_CONFIG.active;
  return (
    <Badge variant="outline">
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", config.dot)} />
      {config.label}
    </Badge>
  );
}

const COUNTRY_FLAGS: Record<string, string> = {
  japanese: "🇯🇵",
  american: "🇺🇸",
  brazilian: "🇧🇷",
  korean: "🇰🇷",
  indonesian: "🇮🇩",
};

export function nationalityFlag(nationality?: string): string {
  return COUNTRY_FLAGS[nationality?.toLowerCase() || ""] || "🌍";
}

/** One labelled fact (icon, term, value) inside a `<dl>`. */
export function StaffFact({
  icon,
  label,
  children,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-start gap-3", className)}>
      <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4">
        {icon}
      </span>
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="truncate text-sm font-medium">{children}</dd>
      </div>
    </div>
  );
}
