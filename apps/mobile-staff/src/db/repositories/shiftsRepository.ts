import type { Shift } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { ShiftModel } from '../models';
import { asString, RawRecord, toTimestamp, registerRepositoryCache } from './utils';

const SHIFT_STATUSES: Shift['status'][] = ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled'];
const SHIFT_TYPES: Shift['shift_type'][] = ['day', 'night', 'on_call'];

function normalizeStatus(value: string | undefined): Shift['status'] {
  return SHIFT_STATUSES.includes(value as Shift['status']) ? (value as Shift['status']) : 'scheduled';
}

function normalizeType(value: string | undefined): Shift['shift_type'] {
  return SHIFT_TYPES.includes(value as Shift['shift_type']) ? (value as Shift['shift_type']) : 'day';
}

function parseShift(raw: RawRecord): Shift | null {
  const id = asString(raw.id);
  const tenantId = asString(raw.tenant_id);
  const staffId = asString(raw.staff_id);
  const shiftType = normalizeType(asString(raw.shift_type));
  const startsAt = asString(raw.starts_at);
  const endsAt = asString(raw.ends_at);
  const status = normalizeStatus(asString(raw.status));
  const createdAt = asString(raw.created_at_iso);
  const updatedAt = asString(raw.updated_at_iso);

  if (!id || !tenantId || !staffId || !startsAt || !endsAt || !createdAt || !updatedAt) {
    return null;
  }

  return {
    id,
    tenant_id: tenantId,
    staff_id: staffId,
    department_id: asString(raw.department_id) ?? null,
    shift_type: shiftType,
    starts_at: startsAt,
    ends_at: endsAt,
    status,
    created_by: asString(raw.created_by) ?? null,
    created_at: createdAt,
    updated_at: updatedAt,
  };
}

function writeShiftRaw(raw: RawRecord, shift: Shift): void {
  raw.id = shift.id;
  raw.tenant_id = shift.tenant_id;
  raw.staff_id = shift.staff_id;
  raw.department_id = shift.department_id ?? null;
  raw.shift_type = shift.shift_type;
  raw.starts_at = shift.starts_at;
  raw.ends_at = shift.ends_at;
  raw.status = shift.status;
  raw.created_by = shift.created_by ?? null;
  raw.created_at_iso = shift.created_at;
  raw.updated_at_iso = shift.updated_at;
}

const shiftCache = new Map<string, Shift>();
let shiftsHydrated = false;
registerRepositoryCache(() => {
  shiftCache.clear();
  shiftsHydrated = false;
});

async function hydrateShiftsCache(): Promise<void> {
  if (shiftsHydrated) {
    return;
  }
  shiftsHydrated = true;

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const records = await database.get<ShiftModel>('shifts').query().fetch();
    for (const record of records) {
      const shift = parseShift(record._raw as RawRecord);
      if (shift) {
        shiftCache.set(shift.id, shift);
      }
    }
  } catch (error) {
    console.log('Unable to hydrate shift cache from WatermelonDB.', error);
  }
}

async function persistShifts(shifts: Shift[]): Promise<void> {
  if (shifts.length === 0) {
    return;
  }

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<ShiftModel>('shifts');
    await database.write(async () => {
      for (const shift of shifts) {
        let record: ShiftModel | null = null;
        try {
          record = await collection.find(shift.id);
        } catch {
          record = null;
        }

        if (record) {
          await record.update((mutable) => {
            writeShiftRaw(mutable._raw as RawRecord, shift);
          });
          continue;
        }

        await collection.create((mutable) => {
          writeShiftRaw(mutable._raw as RawRecord, shift);
        });
      }
    });
  } catch (error) {
    console.log('Unable to persist shifts to WatermelonDB.', error);
  }
}

export async function listShifts(staffId: string, from: string, to: string): Promise<Shift[]> {
  await hydrateShiftsCache();

  const fromTs = toTimestamp(from);
  const toTs = toTimestamp(to);

  const items = Array.from(shiftCache.values()).filter((shift) => {
    if (shift.staff_id !== staffId) return false;
    const startTs = toTimestamp(shift.starts_at);
    return startTs >= fromTs && startTs <= toTs;
  });

  return items.sort((a, b) => toTimestamp(a.starts_at) - toTimestamp(b.starts_at));
}

export async function getShiftById(shiftId: string): Promise<Shift | null> {
  await hydrateShiftsCache();
  return shiftCache.get(shiftId) ?? null;
}

export async function upsertShifts(shifts: Shift[]): Promise<void> {
  await hydrateShiftsCache();
  for (const shift of shifts) {
    shiftCache.set(shift.id, shift);
  }
  await persistShifts(shifts);
}

export async function upsertShift(shift: Shift): Promise<void> {
  await upsertShifts([shift]);
}
