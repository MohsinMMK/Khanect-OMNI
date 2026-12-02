import type { PatientVital } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { VitalsModel } from '../models';
import { asNumber, asString, RawRecord, toTimestamp, registerRepositoryCache } from './utils';

function parseVital(raw: RawRecord): PatientVital | null {
  const id = asString(raw.id);
  const recordedAt = asString(raw.recorded_at);

  if (!id || !recordedAt) {
    return null;
  }

  return {
    id,
    recordedAt,
    temperatureC: asNumber(raw.temperature) ?? null,
    pulseBpm: asNumber(raw.pulse) ?? null,
    systolicBp: null,
    diastolicBp: null,
    oxygenSaturationPct: asNumber(raw.spo2) ?? null,
    respiratoryRateBpm: asNumber(raw.respiratory_rate) ?? null,
    notes: asString(raw.blood_pressure) ?? null,
  };
}

function writeVitalRaw(raw: RawRecord, vital: PatientVital): void {
  raw.id = vital.id;
  raw.temperature = vital.temperatureC ?? null;
  raw.blood_pressure = vital.notes ?? null;
  raw.pulse = vital.pulseBpm ?? null;
  raw.respiratory_rate = vital.respiratoryRateBpm ?? null;
  raw.spo2 = vital.oxygenSaturationPct ?? null;
  raw.recorded_at = vital.recordedAt;
}

const vitalCache = new Map<string, PatientVital>();
let hydrated = false;
registerRepositoryCache(() => {
  vitalCache.clear();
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
    const records = await database.get<VitalsModel>('vitals').query().fetch();
    for (const record of records) {
      const vital = parseVital(record._raw as RawRecord);
      if (vital) {
        vitalCache.set(vital.id, vital);
      }
    }
  } catch (error) {
    console.log('Unable to hydrate vitals cache from WatermelonDB.', error);
  }
}

async function persistVitals(vitals: PatientVital[]): Promise<void> {
  if (vitals.length === 0) {
    return;
  }

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<VitalsModel>('vitals');
    await database.write(async () => {
      for (const vital of vitals) {
        let record: VitalsModel | null = null;
        try {
          record = await collection.find(vital.id);
        } catch {
          record = null;
        }

        if (record) {
          await record.update((mutable) => {
            writeVitalRaw(mutable._raw as RawRecord, vital);
          });
          continue;
        }

        await collection.create((mutable) => {
          writeVitalRaw(mutable._raw as RawRecord, vital);
        });
      }
    });
  } catch (error) {
    console.log('Unable to persist vitals to WatermelonDB.', error);
  }
}

export async function listVitals(): Promise<PatientVital[]> {
  await hydrateCache();
  return Array.from(vitalCache.values()).sort((a, b) => toTimestamp(b.recordedAt) - toTimestamp(a.recordedAt));
}

export async function getVitalById(vitalId: string): Promise<PatientVital | null> {
  await hydrateCache();
  return vitalCache.get(vitalId) ?? null;
}

export async function upsertVitals(vitals: PatientVital[]): Promise<void> {
  await hydrateCache();
  for (const vital of vitals) {
    vitalCache.set(vital.id, vital);
  }
  await persistVitals(vitals);
}

export async function upsertVital(vital: PatientVital): Promise<void> {
  await upsertVitals([vital]);
}

export async function insertVitalOptimistic(vital: PatientVital): Promise<PatientVital> {
  await hydrateCache();
  vitalCache.set(vital.id, vital);
  await persistVitals([vital]);
  return vital;
}
