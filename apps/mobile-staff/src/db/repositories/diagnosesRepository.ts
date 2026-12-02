import type { PatientDiagnosis } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { DiagnosisModel } from '../models';
import { asString, RawRecord, toTimestamp, registerRepositoryCache } from './utils';

function parseDiagnosis(raw: RawRecord): PatientDiagnosis | null {
  const id = asString(raw.id);
  const label = asString(raw.description);
  const recordedAt = asString(raw.diagnosed_at);

  if (!id || !label || !recordedAt) {
    return null;
  }

  return {
    id,
    recordedAt,
    code: asString(raw.icd10_code) ?? null,
    system: 'ICD-10',
    label,
    status: 'active',
    notes: null,
  };
}

function writeDiagnosisRaw(raw: RawRecord, diagnosis: PatientDiagnosis): void {
  raw.id = diagnosis.id;
  raw.icd10_code = diagnosis.code ?? null;
  raw.description = diagnosis.label;
  raw.diagnosed_at = diagnosis.recordedAt;
  raw.created_at_iso = diagnosis.recordedAt;
}

const diagnosisCache = new Map<string, PatientDiagnosis>();
let hydrated = false;
registerRepositoryCache(() => {
  diagnosisCache.clear();
  hydrated = false;
});

async function hydrateCache(): Promise<void> {
  if (hydrated) {
    return;
  }
  hydrated = true;

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const records = await database.get<DiagnosisModel>('diagnoses').query().fetch();
    for (const record of records) {
      const diagnosis = parseDiagnosis(record._raw as RawRecord);
      if (diagnosis) {
        diagnosisCache.set(diagnosis.id, diagnosis);
      }
    }
  } catch (error) {
    console.log('Unable to hydrate diagnoses cache from WatermelonDB.', error);
  }
}

async function persistDiagnoses(diagnoses: PatientDiagnosis[]): Promise<void> {
  if (diagnoses.length === 0) {
    return;
  }

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<DiagnosisModel>('diagnoses');
    await database.write(async () => {
      for (const diagnosis of diagnoses) {
        let record: DiagnosisModel | null = null;
        try {
          record = await collection.find(diagnosis.id);
        } catch {
          record = null;
        }

        if (record) {
          await record.update((mutable) => {
            writeDiagnosisRaw(mutable._raw as RawRecord, diagnosis);
          });
          continue;
        }

        await collection.create((mutable) => {
          writeDiagnosisRaw(mutable._raw as RawRecord, diagnosis);
        });
      }
    });
  } catch (error) {
    console.log('Unable to persist diagnoses to WatermelonDB.', error);
  }
}

export async function listDiagnoses(): Promise<PatientDiagnosis[]> {
  await hydrateCache();
  return Array.from(diagnosisCache.values()).sort((a, b) => toTimestamp(b.recordedAt) - toTimestamp(a.recordedAt));
}

export async function getDiagnosisById(diagnosisId: string): Promise<PatientDiagnosis | null> {
  await hydrateCache();
  return diagnosisCache.get(diagnosisId) ?? null;
}

export async function upsertDiagnoses(diagnoses: PatientDiagnosis[]): Promise<void> {
  await hydrateCache();
  for (const diagnosis of diagnoses) {
    diagnosisCache.set(diagnosis.id, diagnosis);
  }
  await persistDiagnoses(diagnoses);
}

export async function upsertDiagnosis(diagnosis: PatientDiagnosis): Promise<void> {
  await upsertDiagnoses([diagnosis]);
}
