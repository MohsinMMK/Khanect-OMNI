"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { CalendarPlus, PencilSimple, Check, X } from "@/components/icons/hugeicons";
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
    <div className="bg-card rounded-3xl border p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link to="/patients" className="hover:text-foreground transition-colors">
          Patient list
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">Patient detail</span>
      </div>

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <Avatar className="size-20 ring-4 ring-background">
            <AvatarFallback className="text-2xl font-medium bg-muted">
              {initials}
            </AvatarFallback>
          </Avatar>

          {/* Patient Info */}
          <div>
            <h1 className="text-2xl font-semibold">{fullName}</h1>

            {/* Condition Note */}
            <div className="flex items-center gap-2 mt-1">
              {isEditingCondition ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={conditionNote}
                    onChange={(e) => setConditionNote(e.target.value)}
                    placeholder="Add condition note..."
                    className="h-8 w-64"
                    autoFocus
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8"
                    onClick={handleSaveCondition}
                  >
                    <Check className="text-success" data-icon="inline-start" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-8" onClick={handleCancelEdit}>
                    <X className="text-muted-foreground" data-icon="inline-start" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {patient.condition_note ? (
                    <Badge variant="secondary" className="font-normal">
                      {patient.condition_note}
                    </Badge>
                  ) : (
                    <span className="text-sm text-muted-foreground">No condition note</span>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-6"
                    onClick={() => setIsEditingCondition(true)}
                  >
                    <PencilSimple className="text-muted-foreground" data-icon="inline-end" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button onClick={onCreateAppointment}>
            <CalendarPlus className="mr-2" data-icon="inline-start" />
            Create Appointment
          </Button>
        </div>
      </div>
    </div>
  );
}
