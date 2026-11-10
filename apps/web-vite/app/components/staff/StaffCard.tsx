import { Card, CardFooter, CardPanel } from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@khanect/ui";
import {
  Menu,
  MenuPopup,
  MenuGroup,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@khanect/ui";
import { ClockIcon, EllipsisIcon, MailIcon, PencilIcon, PhoneIcon, Trash2Icon } from "lucide-react";
import type { StaffMember } from "@khanect/data-layer";
import { StaffRoleBadge } from "./StaffViewSheet";

interface StaffCardProps {
  staff: StaffMember;
  onEdit?: (staff: StaffMember) => void;
  onDelete?: (staff: StaffMember) => void;
  onEmail?: (staff: StaffMember) => void;
  onView?: (staff: StaffMember) => void;
}

export function StaffCard({ staff, onEdit, onDelete, onEmail, onView }: StaffCardProps) {
  const fullName = `${staff.first_name} ${staff.last_name}`;
  const initials = `${staff.first_name[0]}${staff.last_name[0]}`.toUpperCase();

  const activityLevel = Math.floor(Math.random() * 40) + 60; // Mock activity 60-100%

  return (
    <Card className="group cursor-pointer overflow-hidden" onClick={() => onView?.(staff)}>
      <CardPanel className="relative flex flex-col gap-4">
        {/* Actions menu: its clicks (and its portalled items) must not open the card. */}
        <div className="absolute right-3 top-3" onClick={(e) => e.stopPropagation()}>
          <Menu>
            <MenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
                  aria-label={`${fullName} actions`}
                />
              }
            >
              <EllipsisIcon />
            </MenuTrigger>
            <MenuPopup align="end">
              <MenuGroup>
                <MenuItem onClick={() => onEmail?.(staff)}>
                  <MailIcon />
                  Send Email
                </MenuItem>
                <MenuItem>
                  <PhoneIcon />
                  Call
                </MenuItem>
              </MenuGroup>
              <MenuSeparator />
              <MenuGroup>
                <MenuItem onClick={() => onEdit?.(staff)}>
                  <PencilIcon />
                  Edit
                </MenuItem>
                <MenuItem variant="destructive" onClick={() => onDelete?.(staff)}>
                  <Trash2Icon />
                  Delete
                </MenuItem>
              </MenuGroup>
            </MenuPopup>
          </Menu>
        </div>

        {/* Avatar and Name */}
        <div className="flex flex-col items-center gap-1 text-center">
          <Avatar className="mb-2 size-20">
            <AvatarFallback className="text-lg">{initials}</AvatarFallback>
          </Avatar>
          <h3 className="text-base font-semibold">{fullName}</h3>
          <p className="text-xs text-muted-foreground">{staff.email}</p>
          <div className="mt-2">
            <StaffRoleBadge role={staff.role} label={staff.role.replace(/_/g, " ")} />
          </div>
        </div>

        {/* Activity */}
        <Meter value={activityLevel}>
          <div className="flex items-center justify-between gap-2">
            <MeterLabel className="text-xs font-normal text-muted-foreground">Activity</MeterLabel>
            <MeterValue className="text-xs font-medium">{() => `${activityLevel}%`}</MeterValue>
          </div>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </CardPanel>

      {/* Footer Info */}
      <CardFooter className="justify-between border-t text-xs text-muted-foreground">
        <span>ID: {staff.id.slice(-6).toUpperCase()}</span>
        {staff.role_override && (
          <span className="flex items-center gap-1">
            <ClockIcon className="size-3" aria-hidden="true" />
            Override
          </span>
        )}
      </CardFooter>
    </Card>
  );
}
