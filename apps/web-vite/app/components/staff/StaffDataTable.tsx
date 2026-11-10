"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
import { Checkbox } from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  Menu,
  MenuPopup,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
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
import { StaffStatusBadge, nationalityFlag } from "./StaffViewSheet";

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

const COLUMN_COUNT = 10;

/**
 * Staff directory as a coss card table (p-table-4). Render it straight inside a CardFrame
 * (`DataCard layout="table"`). Rows open the member on click; the name Button is the keyboard
 * route to the same action, and row controls stop their clicks from reaching the row.
 */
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

  const allSelected = staff.length > 0 && selectedIds.length === staff.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  return (
    <Table variant="card" className="min-w-[1120px]">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-12">
            <Checkbox
              aria-label="Select all staff"
              checked={allSelected}
              indeterminate={someSelected}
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
            <TableCell colSpan={COLUMN_COUNT} className="h-32 text-center">
              No staff members found.
            </TableCell>
          </TableRow>
        ) : (
          staff.map((member) => {
            const isSelected = selectedIds.includes(member.id);
            const isFavorite = favorites.has(member.id);
            const fullName = getFullName(member);

            return (
              <TableRow
                key={member.id}
                data-state={isSelected ? "selected" : undefined}
                className="cursor-pointer"
                onClick={() => onView?.(member)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    aria-label={`Select ${fullName}`}
                    checked={isSelected}
                    onCheckedChange={() => toggleSelection(member.id)}
                  />
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  #{member.id.slice(-4).toUpperCase()}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      <AvatarFallback>{getInitials(member.first_name, member.last_name)}</AvatarFallback>
                    </Avatar>
                    <Button
                      variant="link"
                      size="sm"
                      className="px-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        onView?.(member);
                      }}
                    >
                      {fullName}
                      <ExternalLinkIcon data-icon="inline-end" aria-hidden="true" />
                    </Button>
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
                  <StaffStatusBadge status={member.status} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="text-lg" aria-hidden="true">
                      {nationalityFlag(member.nationality)}
                    </span>
                    <span className="text-sm capitalize">{member.nationality || "Unknown"}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {member.location || "-"}
                </TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Favorite ${fullName}`}
                      aria-pressed={isFavorite}
                      onClick={() => toggleFavorite(member.id)}
                    >
                      <HeartIcon
                        className={
                          isFavorite ? "fill-destructive text-destructive" : "text-muted-foreground"
                        }
                      />
                    </Button>
                    <Menu>
                      <MenuTrigger
                        render={
                          <Button variant="ghost" size="icon-sm" aria-label={`${fullName} actions`} />
                        }
                      >
                        <EllipsisIcon />
                      </MenuTrigger>
                      <MenuPopup align="end">
                        <MenuItem onClick={() => onEmail?.(member)}>
                          <MailIcon />
                          Send Email
                        </MenuItem>
                        <MenuSeparator />
                        <MenuItem onClick={() => onEdit?.(member)}>
                          <PencilIcon />
                          Edit
                        </MenuItem>
                        <MenuItem variant="destructive" onClick={() => onDelete?.(member)}>
                          <Trash2Icon />
                          Delete
                        </MenuItem>
                      </MenuPopup>
                    </Menu>
                  </div>
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
