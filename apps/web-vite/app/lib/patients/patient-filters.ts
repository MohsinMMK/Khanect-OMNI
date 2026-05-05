export interface PatientFilters {
  gender?: "male" | "female" | "other" | "prefer_not_to_say";
  bloodGroup?: string;
  minAge?: number;
  maxAge?: number;
  hasAllergies?: boolean;
  hasEmail?: boolean;
  hasPhone?: boolean;
  missingEmail?: boolean;
  missingPhone?: boolean;
  hasAbha?: boolean;
  createdAfter?: string;
  createdBefore?: string;
  sortBy?: "name" | "createdAt" | "email";
  sortDirection?: "asc" | "desc";
  department?: string[];
  status?: "active" | "discharged" | "critical" | "scheduled";
  priority?: "low" | "medium" | "high" | "emergency";
}
