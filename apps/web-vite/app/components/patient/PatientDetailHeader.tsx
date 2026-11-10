"use client";

import { useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardPanel,
  Input,
} from "@khanect/ui";
import { CalendarPlusIcon, CheckIcon, PencilLineIcon, XIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { PatientWithUI } from "./types";

interface PatientDetailHeaderProps {
  patient: PatientWithUI;
  onCreateAppointment?: () => void;
  onUpdateCondition?: (condition: string | null) => void;
}

export function PatientDetailHeader({
  patient,
  onCreateAppointment,
  onUpdateCondition,
}: PatientDetailHeaderProps) {
  const [isEditingCondition, setIsEditingCondition] = useState(false);
  const [conditionNote, setConditionNote] = useState(patient.condition_note || "");

  const fullName = `${patient.first_name} ${patient.last_name}`;
  const initials = `${patient.first_name[0]}${patient.last_name[0]}`.toUpperCase();

  const handleSaveCondition = () => {
    onUpdateCondition?.(conditionNote.trim() || null);
    setIsEditingCondition(false);
  };

  const handleCancelEdit = () => {
    setConditionNote(patient.condition_note || "");
    setIsEditingCondition(false);
  };

  return (
    <Card>
      <CardPanel className="flex flex-col gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to="/patients" />}>Patient list</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Patient detail</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="size-20">
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>

            <div className="flex flex-col gap-1">
              <h1 className="font-heading text-2xl font-bold">{fullName}</h1>

              {/* Condition Note */}
              {isEditingCondition ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={conditionNote}
                    onChange={(e) => setConditionNote(e.target.value)}
                    placeholder="Add condition note..."
                    aria-label="Condition note"
                    className="w-64"
                    size="sm"
                    autoFocus
                  />
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={handleSaveCondition}
                    aria-label="Save condition note"
                  >
                    <CheckIcon />
                  </Button>
                  <Button size="icon-sm" variant="ghost" onClick={handleCancelEdit} aria-label="Cancel editing">
                    <XIcon />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {patient.condition_note ? (
                    <Badge variant="secondary">{patient.condition_note}</Badge>
                  ) : (
                    <span className="text-sm text-muted-foreground">No condition note</span>
                  )}
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    onClick={() => setIsEditingCondition(true)}
                    aria-label="Edit condition note"
                  >
                    <PencilLineIcon />
                  </Button>
                </div>
              )}
            </div>
          </div>

          <Button onClick={onCreateAppointment}>
            <CalendarPlusIcon data-icon="inline-start" />
            Create Appointment
          </Button>
        </div>
      </CardPanel>
    </Card>
  );
}
