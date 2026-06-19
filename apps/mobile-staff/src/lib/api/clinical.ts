import type {
  PatientClinicalNote,
  PatientDiagnosis,
  PatientMedication,
  PatientVital,
} from '@khanect/data-layer';
import {
  enqueueSyncItem,
  insertNoteOptimistic,
  insertVitalOptimistic,
  listDiagnoses,
  listMedications,
  markMedicationAdministeredOptimistic,
  updateNoteOptimistic,
  upsertDiagnoses,
  upsertMedication,
  upsertNote,
  upsertVital,
} from '../../db';
import { queueOfflineError } from '../error/offline-queue';
import {
  normalizeClinicalNote,
  normalizeDiagnosis,
  normalizeMedication,
  normalizeVital,
} from '../trpc/clinical-normalizer';
import { mobileStaffTrpcClient } from '../trpc/client';
import { validateVitalResponse } from '../trpc/response-validator';

export async function recordPatientVital(input: {
  patientId: string;
  temperatureC?: number;
  pulseBpm?: number;
  systolicBp?: number;
  diastolicBp?: number;
  oxygenSaturationPct?: number;
  respiratoryRateBpm?: number;
  notes?: string;
  cvp?: number;
  etco2?: number;
  fio2?: number;
  peep?: number;
  gcsTotal?: number;
  gcsEye?: number;
  gcsVerbal?: number;
  gcsMotor?: number;
  admissionId?: string;
  bedId?: string;
  source?: string;
}): Promise<PatientVital> {
  const optimisticVital: PatientVital = {
    id: `local_${Date.now()}`,
    recordedAt: new Date().toISOString(),
    temperatureC: input.temperatureC ?? null,
    pulseBpm: input.pulseBpm ?? null,
    systolicBp: input.systolicBp ?? null,
    diastolicBp: input.diastolicBp ?? null,
    oxygenSaturationPct: input.oxygenSaturationPct ?? null,
    respiratoryRateBpm: input.respiratoryRateBpm ?? null,
    notes: input.notes ?? null,
  };
  await insertVitalOptimistic(optimisticVital);

  try {
    const result = await mobileStaffTrpcClient.mobile.patients.recordVital.mutate({
      patient_id: input.patientId,
      temperature_c: input.temperatureC,
      systolic_bp: input.systolicBp,
      diastolic_bp: input.diastolicBp,
      pulse_bpm: input.pulseBpm,
      respiratory_rate_bpm: input.respiratoryRateBpm,
      oxygen_saturation_pct: input.oxygenSaturationPct,
      notes: input.notes,
      cvp: input.cvp,
      etco2: input.etco2,
      fio2: input.fio2,
      peep: input.peep,
      gcs_total: input.gcsTotal,
      gcs_eye: input.gcsEye,
      gcs_verbal: input.gcsVerbal,
      gcs_motor: input.gcsMotor,
      admission_id: input.admissionId,
      bed_id: input.bedId,
      source: input.source,
    });
    const validated = validateVitalResponse(result);
    if (!validated) {
      await enqueueSyncItem({
        entityType: 'vital',
        entityId: optimisticVital.id,
        operation: 'create',
        payload: { patient_id: input.patientId, ...input },
        lastError: 'Vital response validation failed',
      });
      return optimisticVital;
    }
    const normalizedVital = normalizeVital(validated);
    await upsertVital(normalizedVital);
    return normalizedVital;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.patients.recordVital',
    });
    await enqueueSyncItem({
      entityType: 'vital',
      entityId: optimisticVital.id,
      operation: 'create',
      payload: { patient_id: input.patientId, ...input },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });
    return optimisticVital;
  }
}

export async function addClinicalNote(input: {
  patientId: string;
  noteType: 'progress' | 'assessment' | 'plan' | 'consult' | 'discharge';
  title: string;
  body: string;
}): Promise<PatientClinicalNote> {
  const optimisticNote: PatientClinicalNote = {
    id: `local_${Date.now()}`,
    recordedAt: new Date().toISOString(),
    authorName: null,
    authorId: null,
    noteType: input.noteType,
    title: input.title,
    body: input.body,
  };
  await insertNoteOptimistic(optimisticNote);

  try {
    const result = await mobileStaffTrpcClient.mobile.patients.addClinicalNote.mutate({
      patient_id: input.patientId,
      note_type: input.noteType,
      title: input.title,
      body: input.body,
    });
    const normalizedNote = normalizeClinicalNote(result.data);
    await upsertNote(normalizedNote);
    return normalizedNote;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.patients.addClinicalNote',
    });
    await enqueueSyncItem({
      entityType: 'note',
      entityId: optimisticNote.id,
      operation: 'create',
      payload: { patient_id: input.patientId, ...input },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });
    return optimisticNote;
  }
}

export async function updateClinicalNote(input: {
  id: string;
  patientId: string;
  title: string;
  body: string;
}): Promise<PatientClinicalNote> {
  const optimisticNote = await updateNoteOptimistic(input.id, { title: input.title, body: input.body });

  try {
    const result = await mobileStaffTrpcClient.mobile.patients.updateClinicalNote.mutate({
      id: input.id,
      patient_id: input.patientId,
      title: input.title,
      body: input.body,
    });
    const normalizedNote = normalizeClinicalNote(result.data);
    await upsertNote(normalizedNote);
    return normalizedNote;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.patients.updateClinicalNote',
    });
    await enqueueSyncItem({
      entityType: 'note',
      entityId: input.id,
      operation: 'update',
      payload: { id: input.id, patient_id: input.patientId, title: input.title, body: input.body },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });
    if (optimisticNote) return optimisticNote;
    throw error;
  }
}

// TODO(Phase 10 Wave 2): queueOfflineError for fetchDiagnoses on network failure
export async function fetchDiagnoses(patientId: string): Promise<PatientDiagnosis[]> {
  const cached = await listDiagnoses();
  if (cached.length > 0) {
    return cached;
  }
  const result = await mobileStaffTrpcClient.mobile.patients.listDiagnoses.query({ patient_id: patientId });
  const normalized = result.data.map((d) => normalizeDiagnosis(d));
  await upsertDiagnoses(normalized);
  return normalized;
}

// TODO(Phase 10 Wave 2): queueOfflineError for fetchMedications on network failure
export async function fetchMedications(patientId: string): Promise<PatientMedication[]> {
  const cached = await listMedications();
  if (cached.length > 0) {
    return cached;
  }
  const result = await mobileStaffTrpcClient.mobile.patients.listMedications.query({ patient_id: patientId });
  const normalized = result.data.map((m) => normalizeMedication(m));
  for (const med of normalized) {
    await upsertMedication(med);
  }
  return normalized;
}

export async function markMedicationAdministered(
  medicationId: string,
  patientId: string,
): Promise<PatientMedication> {
  const optimisticMedication = await markMedicationAdministeredOptimistic(medicationId);

  try {
    const result = await mobileStaffTrpcClient.mobile.patients.markMedicationAdministered.mutate({
      id: medicationId,
      patient_id: patientId,
    });
    const normalizedMedication = normalizeMedication(result.data);
    await upsertMedication(normalizedMedication);
    return normalizedMedication;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.patients.markMedicationAdministered',
    });
    await enqueueSyncItem({
      entityType: 'medication',
      entityId: medicationId,
      operation: 'administer',
      payload: { id: medicationId, patient_id: patientId },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });
    if (optimisticMedication) return optimisticMedication;
    throw error;
  }
}