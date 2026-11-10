import { Card, CardContent } from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@khanect/ui";
import {
  BuildingIcon,
  CircleCheckIcon,
  ClockIcon,
  EllipsisIcon,
  MailIcon,
  PackageIcon,
  PencilIcon,
  PhoneIcon,
  ShieldIcon,
  StethoscopeIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react";
import type { StaffMember } from "@khanect/data-layer";

interface StaffCardProps {
  staff: StaffMember;
  onEdit?: (staff: StaffMember) => void;
  onDelete?: (staff: StaffMember) => void;
  onEmail?: (staff: StaffMember) => void;
  onView?: (staff: StaffMember) => void;
}

const ROLE_CONFIG: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }
> = {
  admin: { icon: ShieldIcon, color: "text-primary", bg: "bg-primary/10" },
  provider: { icon: StethoscopeIcon, color: "text-primary", bg: "bg-primary/10" },
  fulfillment: { icon: PackageIcon, color: "text-muted-foreground", bg: "bg-muted" },
  facilities: { icon: BuildingIcon, color: "text-muted-foreground", bg: "bg-muted" },
  super_admin: { icon: ShieldIcon, color: "text-destructive", bg: "bg-destructive-subtle" },
};

export function StaffCard({ staff, onEdit, onDelete, onEmail, onView }: StaffCardProps) {
  const roleConfig = ROLE_CONFIG[staff.role.toLowerCase()] || {
    icon: UsersIcon,
    color: "text-muted-foreground",
    bg: "bg-muted",
  };
  const RoleIcon = roleConfig.icon;

  const fullName = `${staff.first_name} ${staff.last_name}`;
  const initials = `${staff.first_name[0]}${staff.last_name[0]}`.toUpperCase();

  const activityLevel = Math.floor(Math.random() * 40) + 60; // Mock activity 60-100%

  return (
    <Card
      className="group relative overflow-hidden transition-all duration-200  cursor-pointer"
      onClick={() => onView?.(staff)}
    >
      <CardContent className="p-5">
        {/* Header with menu */}
        <div className="absolute right-3 top-3">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label={`${fullName} actions`}
                />
              }
            >
              <EllipsisIcon data-icon="inline-start" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => onEmail?.(staff)}>
                  <MailIcon className="mr-2" />
                  Send Email
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                  <PhoneIcon className="mr-2" />
                  Call
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit?.(staff);
                  }}
                >
                  <PencilIcon className="mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.(staff);
                  }}
                >
                  <Trash2Icon className="mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Avatar and Name */}
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            <Avatar className="size-20 ring-4 ring-background">
              <AvatarFallback className="text-lg font-medium bg-muted">{initials}</AvatarFallback>
            </Avatar>
            {staff.role_override && (
              <div className="absolute -bottom-1 -right-1 rounded-full bg-secondary p-1">
                <ClockIcon className="size-3 text-background" />
              </div>
            )}
          </div>

          <h3 className="mt-3 font-semibold text-base">{fullName}</h3>
          <p className="text-xs text-muted-foreground">{staff.email}</p>

          {/* Role Badge */}
          <Badge
            variant="secondary"
            className={cn(
              "mt-3 gap-1.5 border-0 font-medium uppercase text-xs tracking-wide",
              roleConfig.bg,
              roleConfig.color,
            )}
          >
            <RoleIcon className="size-3" />
            {staff.role.replace(/_/g, " ")}
          </Badge>
        </div>

        {/* Activity Bar */}
        <div className="mt-4 gap-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <CircleCheckIcon className="size-3" />
              <span>Activity</span>
            </div>
            <span className="font-medium">{activityLevel}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${activityLevel}%` }}
            />
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
          <span>ID: {staff.id.slice(-6).toUpperCase()}</span>
          {staff.role_override && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <ClockIcon className="size-3" />
              Override
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
