"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { Checkbox } from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";

import { Button } from "@khanect/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@khanect/ui";
import {
  EllipsisIcon,
  ExternalLinkIcon,
  HeartIcon,
  MailIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import type { StaffMember } from "@khanect/data-layer";

// Extended staff type with UI-specific fields
interface StaffMemberWithUI extends StaffMember {
  job_title?: string;
  phone?: string;
  status?: "active" | "onboarding" | "terminated";
  nationality?: string;
  location?: string;
}

interface StaffDataTableProps {
  staff: StaffMemberWithUI[];
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onEdit?: (staff: StaffMemberWithUI) => void;
  onDelete?: (staff: StaffMemberWithUI) => void;
  onEmail?: (staff: StaffMemberWithUI) => void;
  onView?: (staff: StaffMemberWithUI) => void;
}

const STATUS_CONFIG: Record<string, { dot: string; label: string }> = {
  active: { dot: "bg-chart-2", label: "Active" },
  onboarding: { dot: "bg-chart-3", label: "Onboarding" },
  terminated: { dot: "bg-destructive", label: "Terminated" },
};

// Country flag emoji mapping
const COUNTRY_FLAGS: Record<string, string> = {
  japanese: "🇯🇵",
  american: "🇺🇸",
  brazilian: "🇧🇷",
  korean: "🇰🇷",
  indonesian: "🇮🇩",
};

export function StaffDataTable({
  staff,
  selectedIds = [],
  onSelectionChange,
  onEdit,
  onDelete,
  onEmail,
  onView,
}: StaffDataTableProps) {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.length === staff.length) {
      onSelectionChange?.([]);
    } else {
      onSelectionChange?.(staff.map((s) => s.id));
    }
  };

  const toggleSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange?.(selectedIds.filter((sid) => sid !== id));
    } else {
      onSelectionChange?.([...selectedIds, id]);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const getFullName = (member: StaffMemberWithUI) => {
    return `${member.first_name} ${member.last_name}`;
  };

  const getStatusConfig = (status?: string) => {
    return STATUS_CONFIG[status || "active"] || STATUS_CONFIG.active;
  };

  const getFlag = (nationality?: string) => {
    if (!nationality) return "🌍";
    return COUNTRY_FLAGS[nationality.toLowerCase()] || "🌍";
  };

  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded-2xl border">
      <Table className="min-w-[1120px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-12">
              <Checkbox
                checked={selectedIds.length === staff.length && staff.length > 0}
                onCheckedChange={() => toggleAll()}
              />
            </TableHead>
            <TableHead className="w-20">ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Job Title</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Nationality</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="w-20 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {staff.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="h-32 text-center">
                No staff members found.
              </TableCell>
            </TableRow>
          ) : (
            staff.map((member) => {
              const statusConfig = getStatusConfig(member.status);
              const isSelected = selectedIds.includes(member.id);
              const isFavorite = favorites.has(member.id);

              return (
                <TableRow
                  key={member.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => onView?.(member)}
                >
                  <TableCell>
                    <Checkbox
                      checked={isSelected}
                      onClick={(e) => e.stopPropagation()}
                      onCheckedChange={() => toggleSelection(member.id)}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    #{member.id.slice(-4).toUpperCase()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback className="text-xs bg-primary/10">
                          {getInitials(member.first_name, member.last_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium">{getFullName(member)}</span>
                        <ExternalLinkIcon className="size-3.5 text-muted-foreground cursor-pointer hover:text-foreground" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {member.job_title || member.role.replace(/_/g, " ")}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{member.email}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {member.phone || "-"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className={`size-2 rounded-full ${statusConfig.dot}`} />
                      <span className="text-sm">{statusConfig.label}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getFlag(member.nationality)}</span>
                      <span className="text-sm capitalize">{member.nationality || "Unknown"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {member.location || "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(member.id);
                        }}
                      >
                        <HeartIcon
                          data-icon="inline-start"
                          className={
                            isFavorite
                              ? "fill-destructive text-destructive"
                              : "text-muted-foreground"
                          }
                        />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              onClick={(e: React.MouseEvent) => e.stopPropagation()}
                            >
                              <EllipsisIcon data-icon="inline-end" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              onEmail?.(member);
                            }}
                          >
                            <MailIcon data-icon="inline-start" />
                            Send Email
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit?.(member);
                            }}
                          >
                            <PencilIcon data-icon="inline-start" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete?.(member);
                            }}
                          >
                            <Trash2Icon data-icon="inline-start" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
