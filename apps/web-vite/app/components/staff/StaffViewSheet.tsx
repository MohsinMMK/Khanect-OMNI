"use client";

import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import {
  BuildingIcon,
  CalendarIcon,
  MailIcon,
  MapPinIcon,
  PackageIcon,
  PencilIcon,
  PhoneIcon,
  ShieldIcon,
  StethoscopeIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import type { StaffMember } from "@khanect/data-layer";
import { cn } from "@khanect/ui";

interface StaffMemberWithUI extends StaffMember {
  job_title?: string;
  phone?: string;
  status?: "active" | "onboarding" | "terminated";
  nationality?: string;
  location?: string;
  join_date?: string;
  department?: string;
}

interface StaffViewSheetProps {
  staff: StaffMemberWithUI | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete?: (staff: StaffMemberWithUI) => void;
  onEmail?: (staff: StaffMemberWithUI) => void;
  editOpen?: boolean;
}

const ROLE_CONFIG: Record<
  string,
  { icon: React.ComponentType; label: string; color: string; bg: string }
> = {
  admin: { icon: ShieldIcon, label: "Administrator", color: "text-primary", bg: "bg-primary/10" },
  provider: {
    icon: StethoscopeIcon,
    label: "Healthcare Provider",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  fulfillment: {
    icon: PackageIcon,
    label: "Fulfillment Staff",
    color: "text-muted-foreground",
    bg: "bg-muted",
  },
  facilities: {
    icon: BuildingIcon,
    label: "Facilities Staff",
    color: "text-muted-foreground",
    bg: "bg-muted",
  },
  super_admin: {
    icon: ShieldIcon,
    label: "Super Admin",
    color: "text-destructive",
    bg: "bg-destructive-subtle",
  },
};

const STATUS_CONFIG: Record<string, { dot: string; label: string }> = {
  active: { dot: "bg-chart-2", label: "Active" },
  onboarding: { dot: "bg-chart-3", label: "Onboarding" },
  terminated: { dot: "bg-destructive", label: "Terminated" },
};

const COUNTRY_FLAGS: Record<string, string> = {
  japanese: "🇯🇵",
  american: "🇺🇸",
  brazilian: "🇧🇷",
  korean: "🇰🇷",
  indonesian: "🇮🇩",
};

export function StaffViewSheet({
  staff,
  open,
  onOpenChange,
  onEdit,
  onDelete,
  onEmail,
  editOpen = false,
}: StaffViewSheetProps) {
  if (!staff) return null;

  const roleConfig = ROLE_CONFIG[staff.role.toLowerCase()] || {
    icon: UsersIcon,
    label: staff.role.replace(/_/g, " "),
    color: "text-muted-foreground",
    bg: "bg-muted",
  };
  const RoleIcon = roleConfig.icon;

  const statusConfig = STATUS_CONFIG[staff.status || "active"] || STATUS_CONFIG.active;
  const fullName = `${staff.first_name} ${staff.last_name}`;
  const initials = `${staff.first_name[0]}${staff.last_name[0]}`.toUpperCase();
  const flag = COUNTRY_FLAGS[staff.nationality?.toLowerCase() || ""] || "🌍";

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup
        showCloseButton
        portalProps={{ render: <div data-drawer-stack={editOpen ? "behind" : undefined} /> }}
        className={cn(
          "!w-[620px] sm:max-w-none overflow-hidden rounded-2xl transition-all",
          editOpen && "translate-x-[84%]",
        )}
        style={{
          top: "16px",
          bottom: "16px",
          height: "calc(100vh - 32px)",
          right: editOpen ? "0px" : "8px",
        }}
      >
        <DrawerTitle className="sr-only">Staff Details</DrawerTitle>
        <DrawerDescription className="sr-only">View details for {fullName}</DrawerDescription>

        <DrawerPanel>
          {/* Profile Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <Avatar className="size-24 ring-4 ring-background">
              <AvatarFallback className="text-2xl font-medium bg-muted">{initials}</AvatarFallback>
            </Avatar>

            <h2 className="mt-4 text-xl font-semibold">{fullName}</h2>
            <p className="text-sm text-muted-foreground">
              {staff.job_title || staff.role.replace(/_/g, " ")}
            </p>

            <div className="flex items-center gap-3 mt-3">
              <Badge
                variant="secondary"
                className={`gap-1.5 ${roleConfig.bg} ${roleConfig.color} border-0 font-medium uppercase text-xs tracking-wide`}
              >
                <RoleIcon />
                {roleConfig.label}
              </Badge>
              <div className="flex items-center gap-2">
                <span className={`size-2 rounded-full ${statusConfig.dot}`} />
                <span className="text-xs text-muted-foreground">{statusConfig.label}</span>
              </div>
            </div>
          </div>

          {/* Contact Information Card */}
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardPanel className="grid gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                  <MailIcon />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-muted-foreground">{staff.email}</p>
                  <p className="text-xs text-muted-foreground">Email Address</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                  <PhoneIcon />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">{staff.phone || "Not provided"}</p>
                  <p className="text-xs text-muted-foreground">Phone Number</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                  <MapPinIcon />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">{staff.location || "Not provided"}</p>
                  <p className="text-xs text-muted-foreground">Location</p>
                </div>
              </div>
            </CardPanel>
          </Card>

          {/* Details Card */}
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Additional Details
              </CardTitle>
            </CardHeader>
            <CardPanel>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-2xl bg-muted text-lg">
                    {flag}
                  </div>
                  <div>
                    <p className="text-sm font-medium capitalize text-muted-foreground">{staff.nationality || "-"}</p>
                    <p className="text-xs text-muted-foreground">Nationality</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                    <CalendarIcon />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{staff.join_date || "-"}</p>
                    <p className="text-xs text-muted-foreground">Join Date</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                    <ShieldIcon />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{staff.department || "General"}</p>
                    <p className="text-xs text-muted-foreground">Department</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-2xl bg-muted font-mono text-sm">
                    ID
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">#{staff.id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-muted-foreground">Staff ID</p>
                  </div>
                </div>
              </div>
            </CardPanel>
          </Card>

          {/* Role Info Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Role Configuration
              </CardTitle>
            </CardHeader>
            <CardPanel>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="text-xs">
                    {staff.role_override ? "Override" : "Standard"}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {staff.role_override
                      ? "Custom role permissions applied"
                      : "Default role permissions"}
                  </span>
                </div>
              </div>
            </CardPanel>
          </Card>
        </DrawerPanel>

        {/* Footer Actions */}
        <DrawerFooter>
          <div className="flex flex-1 gap-3">
            <Button variant="outline" className="flex-1" onClick={() => onEmail?.(staff)}>
              <MailIcon data-icon="inline-end" />
              <span className="ml-2">Email</span>
            </Button>
            <Button className="flex-1" onClick={onEdit}>
              <PencilIcon data-icon="inline-start" />
              <span className="ml-2">Edit</span>
            </Button>
            <Button
              variant="outline"
              className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => {
                onOpenChange(false);
                onDelete?.(staff);
              }}
            >
              <Trash2Icon data-icon="inline-start" />
              <span className="ml-2">Delete</span>
            </Button>
          </div>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
