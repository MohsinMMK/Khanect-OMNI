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
    temperatureC: remote.temperature ?? null,
    pulseBpm: remote.pulse ?? null,
    systolicBp: null,
    diastolicBp: null,
    oxygenSaturationPct: remote.spo2 ?? null,
    respiratoryRateBpm: remote.respiratory_rate ?? null,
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
