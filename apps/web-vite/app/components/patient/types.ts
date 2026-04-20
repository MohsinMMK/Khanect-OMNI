import type { PatientDetail } from "@khanect/data-layer";
import type { PatientStatus } from "./PatientStatusTabs";

// Extended patient type with UI-specific fields
// Note: We omit 'appointments' from PatientDetail to avoid type conflicts
// and use 'appointmentHistory' instead for the UI-specific structure
export interface PatientWithUI extends Omit<PatientDetail, "appointments"> {
  status?: PatientStatus;
  // Zendenta-style fields
  last_visit?: string | null;
  last_treatment?: string | null;
  condition_note?: string | null;
  oral_habits?: {
    last_dental_visit?: string;
    started_dental_care?: string;
    teeth_wash_frequency?: string;
    uses_mouthwash?: boolean;
    uses_floss?: boolean;
    toothbrush_change_frequency?: string;
    last_updated?: string;
  };
  condition_questions?: {
    has_uneven_jawline?: boolean;
    has_braces?: boolean;
    has_dental_implants?: boolean;
  };
  attachments?: {
    id: string;
    filename: string;
    url: string;
    type: "image" | "document";
    notes?: string;
  }[];
  appointmentHistory?: Array<{
    id: string;
    date: string;
    time: string;
    provider: string;
    department: string;
    reason: string;
    status: "completed" | "cancelled" | "no_show" | "scheduled";
    notes?: string;
  }>;
  treatments?: Array<{
    id: string;
    date: string;
    month: string;
    day: string;
    condition: string;
    treatment: string;
    dentist: string;
    status: "done" | "pending";
    notes?: string;
    tooth_number?: number;
  }>;
  upcomingTreatments?: Array<{
    id: string;
    date: string;
    time: string;
    provider: string;
    department: string;
    treatment: string;
    description: string;
    priority: "high" | "medium" | "low";
    status: "scheduled" | "recommended" | "pending_confirmation";
  }>;
}
