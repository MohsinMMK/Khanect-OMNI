import type { PatientWithUI } from "../../components/patient/types";
import { exportToCsv } from "../csv-export";

interface CsvColumn {
  key: string;
  label: string;
}

const PATIENT_CSV_COLUMNS: CsvColumn[] = [
  { key: "id", label: "ID" },
  { key: "name", label: "Name" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "gender", label: "Gender" },
  { key: "blood_group", label: "Blood Group" },
  { key: "status", label: "Status" },
  { key: "created_at", label: "Registered" },
];

function buildPatientCsvRows(patients: PatientWithUI[]): Record<string, unknown>[] {
  return patients.map((p) => ({
    id: p.id,
    name: `${p.first_name} ${p.last_name}`.trim(),
    phone: p.phone ?? "",
    email: p.email ?? "",
    gender: p.gender ?? "",
    blood_group: p.blood_group ?? "",
    status: p.status ?? "",
    created_at: p.created_at,
  }));
}

export function exportPatientsToCsv(
  patients: PatientWithUI[],
  filename?: string,
): void {
  const rows = buildPatientCsvRows(patients);
  const defaultFilename = `patients-${new Date().toISOString().split("T")[0]}.csv`;
  exportToCsv(filename ?? defaultFilename, rows, PATIENT_CSV_COLUMNS);
}
