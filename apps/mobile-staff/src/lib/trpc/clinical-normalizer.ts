import type {
  MobileVitalResponse,
  MobileClinicalNoteResponse,
  MobileDiagnosis,
  MobileMedication,
} from '@khanect/api-client';
import type {
  PatientVital,
  PatientClinicalNote,
  PatientDiagnosis,
  PatientMedication,
} from '@khanect/data-layer';

export function normalizeVital(remote: MobileVitalResponse['data']): PatientVital {
  return {
    id: remote.id,
    recordedAt: remote.recorded_at,
    temperatureC: remote.temperature_c ?? null,
    pulseBpm: remote.pulse_bpm ?? null,
    systolicBp: remote.systolic_bp ?? null,
    diastolicBp: remote.diastolic_bp ?? null,
    oxygenSaturationPct: remote.oxygen_saturation_pct ?? null,
    respiratoryRateBpm: remote.respiratory_rate_bpm ?? null,
    notes: remote.notes ?? null,
  };
}

export function normalizeClinicalNote(remote: MobileClinicalNoteResponse['data']): PatientClinicalNote {
  return {
    id: remote.id,
    recordedAt: remote.recorded_at,
    authorName: remote.author_name ?? null,
    authorId: remote.author_id ?? null,
    noteType: remote.note_type,
    title: remote.title,
    body: remote.body,
  };
}

export function normalizeDiagnosis(remote: MobileDiagnosis): PatientDiagnosis {
  return {
    id: remote.id,
    recordedAt: remote.recorded_at,
    code: remote.code ?? null,
    system: remote.system ?? null,
    label: remote.label,
    status: remote.status,
    notes: remote.notes ?? null,
  };
}

export function normalizeMedication(remote: MobileMedication): PatientMedication {
  return {
    id: remote.id,
    prescribedAt: remote.prescribed_at,
    name: remote.name,
    genericName: remote.generic_name ?? null,
    dosage: remote.dosage ?? null,
    frequency: remote.frequency ?? null,
    route: remote.route ?? null,
    durationDays: remote.duration_days ?? null,
    status: remote.status,
    instructions: remote.instructions ?? null,
    prescriberName: remote.prescriber_name ?? null,
  };
}
