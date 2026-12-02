import type { PatientMedication } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { MedicationModel } from '../models';
import { asNumber, asString, RawRecord, toTimestamp, registerRepositoryCache } from './utils';

function parseMedication(raw: RawRecord): PatientMedication | null {
  const id = asString(raw.id);
  const name = asString(raw.name);
  const prescribedAt = asString(raw.prescribed_at);

  if (!id || !name || !prescribedAt) {
    return null;
  }

  return {
    id,
    prescribedAt,
    name,
    genericName: null,
    dosage: asString(raw.dosage) ?? null,
    frequency: asString(raw.frequency) ?? null,
    route: null,
    durationDays: asNumber(raw.duration_days) ?? null,
    status: 'active',
    instructions: null,
    prescriberName: asString(raw.prescribed_by) ?? null,
  };
}

function writeMedicationRaw(raw: RawRecord, medication: PatientMedication): void {
  raw.id = medication.id;
  raw.name = medication.name;
  raw.dosage = medication.dosage ?? null;
  raw.frequency = medication.frequency ?? null;
  raw.duration_days = medication.durationDays ?? null;
  raw.prescribed_at = medication.prescribedAt;
  raw.created_at_iso = medication.prescribedAt;
}

const medicationCache = new Map<string, PatientMedication>();
let hydrated = false;
registerRepositoryCache(() => {
  medicationCache.clear();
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
    const records = await database.get<MedicationModel>('medications').query().fetch();
    for (const record of records) {
      const medication = parseMedication(record._raw as RawRecord);
      if (medication) {
        medicationCache.set(medication.id, medication);
      }
    }
  } catch (error) {
    console.log('Unable to hydrate medications cache from WatermelonDB.', error);
  }
}

async function persistMedications(medications: PatientMedication[]): Promise<void> {
  if (medications.length === 0) {
    return;
  }

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<MedicationModel>('medications');
    await database.write(async () => {
      for (const medication of medications) {
        let record: MedicationModel | null = null;
        try {
          record = await collection.find(medication.id);
        } catch {
          record = null;
        }

        if (record) {
          await record.update((mutable) => {
            writeMedicationRaw(mutable._raw as RawRecord, medication);
          });
          continue;
        }

        await collection.create((mutable) => {
          writeMedicationRaw(mutable._raw as RawRecord, medication);
        });
      }
    });
  } catch (error) {
    console.log('Unable to persist medications to WatermelonDB.', error);
  }
}

export async function listMedications(): Promise<PatientMedication[]> {
  await hydrateCache();
  return Array.from(medicationCache.values()).sort((a, b) => toTimestamp(b.prescribedAt) - toTimestamp(a.prescribedAt));
}

export async function getMedicationById(medicationId: string): Promise<PatientMedication | null> {
  await hydrateCache();
  return medicationCache.get(medicationId) ?? null;
}

export async function upsertMedications(medications: PatientMedication[]): Promise<void> {
  await hydrateCache();
  for (const medication of medications) {
    medicationCache.set(medication.id, medication);
  }
  await persistMedications(medications);
}

export async function upsertMedication(medication: PatientMedication): Promise<void> {
  await upsertMedications([medication]);
}

export async function markMedicationAdministeredOptimistic(
  medicationId: string
): Promise<PatientMedication | null> {
  await hydrateCache();

  const existing = medicationCache.get(medicationId);
  if (!existing) {
    return null;
  }

  const optimisticMedication: PatientMedication = {
    ...existing,
    status: existing.status === 'active' ? 'administered' : existing.status,
  };

  medicationCache.set(medicationId, optimisticMedication);
  await persistMedications([optimisticMedication]);
  return optimisticMedication;
}
