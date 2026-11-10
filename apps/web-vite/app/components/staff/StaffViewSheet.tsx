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
import { Frame, FrameHeader, FramePanel, FrameTitle } from "@khanect/ui";
import {
  CalendarIcon,
  HashIcon,
  MailIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  ShieldIcon,
  Trash2Icon,
} from "lucide-react";
import type { StaffMember } from "@khanect/data-layer";
import { cn } from "@khanect/ui";
import { StaffFact, StaffRoleBadge, StaffStatusBadge, nationalityFlag } from "./staff-badges";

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

  const fullName = `${staff.first_name} ${staff.last_name}`;
  const initials = `${staff.first_name[0]}${staff.last_name[0]}`.toUpperCase();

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

        <DrawerPanel className="flex flex-col gap-4">
          {/* Profile Header */}
          <div className="flex flex-col items-center gap-1 pb-2 text-center">
            <Avatar className="size-24">
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>

            <h2 className="mt-3 font-heading text-xl font-semibold">{fullName}</h2>
            <p className="text-sm text-muted-foreground">
              {staff.job_title || staff.role.replace(/_/g, " ")}
            </p>

            <div className="mt-2 flex items-center gap-2">
              <StaffRoleBadge role={staff.role} />
              <StaffStatusBadge status={staff.status} />
            </div>
          </div>

          {/* Contact Information */}
          <Frame>
            <FrameHeader>
              <FrameTitle>Contact Information</FrameTitle>
            </FrameHeader>
            <FramePanel>
              <dl className="flex flex-col gap-4">
                <StaffFact icon={<MailIcon />} label="Email Address">
                  {staff.email}
                </StaffFact>
                <StaffFact icon={<PhoneIcon />} label="Phone Number">
                  {staff.phone || "Not provided"}
                </StaffFact>
                <StaffFact icon={<MapPinIcon />} label="Location">
                  {staff.location || "Not provided"}
                </StaffFact>
              </dl>
            </FramePanel>
          </Frame>

          {/* Additional Details */}
          <Frame>
            <FrameHeader>
              <FrameTitle>Additional Details</FrameTitle>
            </FrameHeader>
            <FramePanel>
              <dl className="grid grid-cols-2 gap-4">
                <StaffFact icon={nationalityFlag(staff.nationality)} label="Nationality">
                  <span className="capitalize">{staff.nationality || "-"}</span>
                </StaffFact>
                <StaffFact icon={<CalendarIcon />} label="Join Date">
                  {staff.join_date || "-"}
                </StaffFact>
                <StaffFact icon={<ShieldIcon />} label="Department">
                  {staff.department || "General"}
                </StaffFact>
                <StaffFact icon={<HashIcon />} label="Staff ID">
                  #{staff.id.slice(-8).toUpperCase()}
                </StaffFact>
              </dl>
            </FramePanel>
          </Frame>

          {/* Role Configuration */}
          <Frame>
            <FrameHeader>
              <FrameTitle>Role Configuration</FrameTitle>
            </FrameHeader>
            <FramePanel className="flex items-center gap-3">
              <Badge variant="outline">{staff.role_override ? "Override" : "Standard"}</Badge>
              <span className="text-sm text-muted-foreground">
                {staff.role_override ? "Custom role permissions applied" : "Default role permissions"}
              </span>
            </FramePanel>
          </Frame>
        </DrawerPanel>

        {/* Footer Actions */}
        <DrawerFooter>
          <div className="flex flex-1 gap-3">
            <Button variant="outline" className="flex-1" onClick={() => onEmail?.(staff)}>
              <MailIcon data-icon="inline-start" />
              Email
            </Button>
            <Button className="flex-1" onClick={onEdit}>
              <PencilIcon data-icon="inline-start" />
              Edit
            </Button>
            <Button
              variant="destructive-outline"
              className="flex-1"
              onClick={() => {
                onOpenChange(false);
                onDelete?.(staff);
              }}
            >
              <Trash2Icon data-icon="inline-start" />
              Delete
            </Button>
          </div>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
