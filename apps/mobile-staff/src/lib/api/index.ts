/**
 * Mobile staff offline-capable API layer.
 *
 * Transition module: reads/writes still route through WatermelonDB optimistic
 * paths and tRPC. Migrate callers to `@khanect/data-layer` hooks incrementally;
 * keep offline mutation helpers here until sync worker coverage is complete.
 */

export type { Task, Alert, ScheduleEvent, ScheduleEventKind, ScannedPatient, ScanResult } from './types';

export { isAuthError, TokenError } from './auth';
export { scanBarcode } from './scan';
export { fetchScheduleEvents } from './schedule';
export { updateTaskStatus, updateTaskPriority } from './tasks';
export {
  recordPatientVital,
  addClinicalNote,
  updateClinicalNote,
  fetchDiagnoses,
  fetchMedications,
  markMedicationAdministered,
} from './clinical';