import type { ReactNode } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
  cn,
} from "@khanect/ui";
import { BedIcon, CircleCheckIcon, SparklesIcon, UserIcon, WrenchIcon, type LucideIcon } from "lucide-react";
import type { WardBed } from "@khanect/data-layer";

/**
 * Bed board parts shared by the facilities bed board (live data) and the admin bed board (demo
 * data): one status table, a bed tile (coss Button when clickable, so beds stay keyboard reachable)
 * and a ward card (coss Card with the occupancy in the card action). Only maintenance keeps a
 * destructive tint.
 */
export type BedStatus = "occupied" | "available" | "cleaning" | "maintenance";

export const BED_STATUS: Record<
  BedStatus,
  {
    label: string;
    icon: LucideIcon;
    iconClass: string;
    badge: "default" | "secondary" | "outline";
  }
> = {
  occupied: { label: "Occupied", icon: BedIcon, iconClass: "text-primary", badge: "secondary" },
  available: { label: "Available", icon: CircleCheckIcon, iconClass: "text-primary", badge: "default" },
  cleaning: { label: "Cleaning", icon: SparklesIcon, iconClass: "text-muted-foreground", badge: "outline" },
  maintenance: { label: "Maintenance", icon: WrenchIcon, iconClass: "text-destructive", badge: "outline" },
};

/** Unknown backend statuses are shown as maintenance (out of service). */
export function toBedStatus(status: string): BedStatus {
  if (status === "occupied" || status === "available" || status === "cleaning") return status;
  return "maintenance";
}

/** Icon sizing the coss Button gives bare svgs, set explicitly so read-only Cards match. */
const BED_ICON_CLASS = "size-4.5 opacity-80 sm:size-4";

/**
 * A bed is a coss Button when it opens something and a read-only coss Card otherwise, so keyboard
 * users never tab through dead controls. `className` overrides the coss Button height, so it must
 * set the `sm:` height too or tailwind-merge keeps `sm:h-8` (guarded by test/button-heights.test.ts).
 */
function BedSurface({
  onClick,
  className,
  children,
}: {
  onClick?: () => void;
  className: string;
  children: ReactNode;
}) {
  const layout = cn("flex-col items-stretch justify-between p-3 text-left", className);
  if (onClick) {
    return (
      <Button variant="outline" onClick={onClick} className={layout}>
        {children}
      </Button>
    );
  }
  return (
    <Card
      className={cn(
        "gap-2 rounded-lg font-medium text-base before:rounded-[calc(var(--radius-lg)-1px)] sm:text-sm",
        layout,
      )}
    >
      {children}
    </Card>
  );
}

export function BedTile({
  number,
  status,
  onClick,
}: {
  number: string;
  status: string;
  onClick?: () => void;
}) {
  const config = BED_STATUS[toBedStatus(status)];
  const Icon = config.icon;

  return (
    <BedSurface onClick={onClick} className="h-auto min-h-24 w-full sm:h-auto">
      <Icon aria-hidden="true" className={cn(BED_ICON_CLASS, config.iconClass)} />
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-2xl font-semibold leading-none">{number}</span>
        <span className="truncate text-xs font-normal text-muted-foreground">{config.label}</span>
      </span>
    </BedSurface>
  );
}

export function WardBedsCard({
  name,
  description,
  occupancy,
  children,
}: {
  name: string;
  description: ReactNode;
  occupancy: number;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{name}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction className="flex flex-col items-end gap-1">
          <span className="text-2xl font-semibold tabular-nums leading-none">{occupancy}%</span>
          <span className="text-xs text-muted-foreground">Occupancy</span>
        </CardAction>
      </CardHeader>
      <CardPanel>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{children}</div>
      </CardPanel>
    </Card>
  );
}

interface BedCardProps {
  bed: WardBed;
  onClick?: () => void;
  patientName?: string;
  patientAvatarUrl?: string;
}

export function BedCard({ bed, onClick, patientName, patientAvatarUrl }: BedCardProps) {
  const config = BED_STATUS[toBedStatus(bed.status)];

  return (
    <BedSurface onClick={onClick} className="h-30 w-35 sm:h-30">
      <span className="flex items-start">
        <Badge variant={config.badge}>{config.label}</Badge>
      </span>

      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-2xl font-bold leading-none text-muted-foreground">{bed.bed_number}</span>
        {bed.status === "occupied" && patientName && (
          <span className="flex min-w-0 items-center gap-1.5">
            {patientAvatarUrl ? (
              <Avatar className="size-6">
                <AvatarImage src={patientAvatarUrl} alt={patientName} />
                <AvatarFallback className="text-xs">{patientName.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            ) : (
              <UserIcon aria-hidden="true" className={cn(BED_ICON_CLASS, "text-muted-foreground")} />
            )}
            <span className="truncate text-xs font-normal text-muted-foreground">{patientName}</span>
          </span>
        )}
      </span>
    </BedSurface>
  );
}
