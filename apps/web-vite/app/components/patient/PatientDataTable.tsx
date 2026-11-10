"use client";

import { useState } from "react";
import { CardFrame, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@khanect/ui";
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
import { EllipsisIcon, HeartIcon, MailIcon, PencilIcon, PhoneIcon, Trash2Icon } from "lucide-react";
import { BulkActionBar, type BulkPatientStatus } from "./BulkActionBar";
import type { PatientWithUI } from "./types";

interface PatientDataTableProps {
  patients: PatientWithUI[];
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onEdit?: () => void;
  onDelete?: (patient: PatientWithUI) => void;
  onEmail?: (patient: PatientWithUI) => void;
  onView?: (patient: PatientWithUI) => void;
  onNavigate?: (patientId: string) => void;
  onBulkExport?: (ids: string[]) => void;
  onBulkUpdateStatus?: (ids: string[], status: BulkPatientStatus) => void;
}

function formatDateShort(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  // Pin locale so table dates are stable across CI/dev machines (India product).
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase();
}

function getFullName(patient: PatientWithUI) {
  return `${patient.first_name} ${patient.last_name}`.trim();
}

export function PatientDataTable({
  patients,
  selectedIds = [],
  onSelectionChange,
  onEdit,
  onDelete,
  onEmail,
  onView,
  onNavigate,
  onBulkExport,
  onBulkUpdateStatus,
}: PatientDataTableProps) {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.length === patients.length) {
      onSelectionChange?.([]);
    } else {
      onSelectionChange?.(patients.map((p) => p.id));
    }
  };

  const toggleSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange?.(selectedIds.filter((sid) => sid !== id));
    } else {
      onSelectionChange?.([...selectedIds, id]);
    }
  };

  const handleRowClick = (patient: PatientWithUI) => {
    if (onNavigate) {
      onNavigate(patient.id);
    } else {
      onView?.(patient);
    }
  };

  const hasBulkActions = selectedIds.length > 0 && (onBulkExport || onBulkUpdateStatus);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {hasBulkActions && (
        <BulkActionBar
          count={selectedIds.length}
          onClear={() => onSelectionChange?.([])}
          onExport={() => onBulkExport?.(selectedIds)}
          onUpdateStatus={(status) => onBulkUpdateStatus?.(selectedIds, status)}
        />
      )}
      {/* coss card table (p-table-4/8): CardFrame around Table variant="card" */}
      <CardFrame className="min-w-0 max-w-full">
        <Table variant="card" className="min-w-[1080px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  aria-label="Select all patients"
                  checked={selectedIds.length === patients.length && patients.length > 0}
                  onCheckedChange={() => toggleAll()}
                />
              </TableHead>
              <TableHead>Patient Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Registered</TableHead>
              <TableHead>Last Visit</TableHead>
              <TableHead>Last Treatment</TableHead>
              <TableHead className="w-20 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-32 text-center">
                  No patients found.
                </TableCell>
              </TableRow>
            ) : (
              patients.map((patient) => {
                const isSelected = selectedIds.includes(patient.id);
                const isFavorite = favorites.has(patient.id);
                const fullName = getFullName(patient);

                return (
                  <TableRow
                    key={patient.id}
                    className="cursor-pointer"
                    data-state={isSelected ? "selected" : undefined}
                    onClick={() => handleRowClick(patient)}
                  >
                    <TableCell>
                      <Checkbox
                        aria-label={`Select ${fullName}`}
                        checked={isSelected}
                        onClick={(e) => e.stopPropagation()}
                        onCheckedChange={() => toggleSelection(patient.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(patient.first_name, patient.last_name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{fullName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <PhoneIcon className="size-3.5" />
                        {patient.phone || "—"}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {patient.email || "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                      {patient.address || "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateShort(patient.created_at)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDateShort(patient.last_visit)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                      {patient.last_treatment || "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Favourite ${fullName}`}
                          aria-pressed={isFavorite}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(patient.id);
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
                        <Menu>
                          <MenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`${fullName} actions`}
                                onClick={(e: React.MouseEvent) => e.stopPropagation()}
                              >
                                <EllipsisIcon data-icon="inline-end" />
                              </Button>
                            }
                          />
                          <MenuPopup align="end">
                            <MenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                onEmail?.(patient);
                              }}
                            >
                              <MailIcon data-icon="inline-start" />
                              Send Email
                            </MenuItem>
                            <MenuSeparator />
                            <MenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                onView?.(patient);
                                onEdit?.();
                              }}
                            >
                              <PencilIcon data-icon="inline-start" />
                              Edit
                            </MenuItem>
                            <MenuItem
                              variant="destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete?.(patient);
                              }}
                            >
                              <Trash2Icon data-icon="inline-start" />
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
      </CardFrame>
    </div>
  );
}
