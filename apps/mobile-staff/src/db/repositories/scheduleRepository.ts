import type { ScheduleEvent } from '../../lib/api/types';
import { getStaffDatabase } from '../database';
import { ScheduleEventModel } from '../models';
import { asString, RawRecord, toTimestamp, registerRepositoryCache } from './utils';

const EVENT_KINDS = new Set<ScheduleEvent['kind']>(['appointment', 'task']);

function parseScheduleEvent(raw: RawRecord): ScheduleEvent | null {
  const id = asString(raw.id);
  const kindRaw = asString(raw.kind);
  const startsAt = asString(raw.starts_at);
  const endsAt = asString(raw.ends_at);
  const status = asString(raw.status);
  const title = asString(raw.title);

  if (!id || !kindRaw || !startsAt || !endsAt || !status || !title || !EVENT_KINDS.has(kindRaw as ScheduleEvent['kind'])) {
    return null;
  }

  return {
    id,
    kind: kindRaw as ScheduleEvent['kind'],
    starts_at: startsAt,
    ends_at: endsAt,
    status,
    title,
    notes: asString(raw.notes),
    patient_id: asString(raw.patient_id),
    provider_id: asString(raw.provider_id),
    assignee_id: asString(raw.assignee_id),
  };
}

function writeScheduleEventRaw(raw: RawRecord, event: ScheduleEvent): void {
  raw.id = event.id;
  raw.kind = event.kind;
  raw.starts_at = event.starts_at;
  raw.ends_at = event.ends_at;
  raw.status = event.status;
  raw.title = event.title;
  raw.notes = event.notes ?? null;
  raw.patient_id = event.patient_id ?? null;
  raw.provider_id = event.provider_id ?? null;
  raw.assignee_id = event.assignee_id ?? null;
}

const scheduleCache = new Map<string, ScheduleEvent>();
let hydrated = false;
registerRepositoryCache(() => {
  scheduleCache.clear();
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
    const records = await database.get<ScheduleEventModel>('schedule_events').query().fetch();
    for (const record of records) {
      const event = parseScheduleEvent(record._raw as RawRecord);
      if (event) {
        scheduleCache.set(event.id, event);
      }
    }
  } catch (error) {
    console.log('Unable to hydrate schedule cache from WatermelonDB.', error);
  }
}

async function persistReplace(events: ScheduleEvent[]): Promise<void> {
  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<ScheduleEventModel>('schedule_events');
    const keepIds = new Set(events.map((event) => event.id));

    await database.write(async () => {
      const existing = await collection.query().fetch();
      for (const record of existing) {
        if (!keepIds.has(record.id)) {
          await record.destroyPermanently();
        }
      }

      for (const event of events) {
        let record: ScheduleEventModel | null = null;
        try {
          record = await collection.find(event.id);
        } catch {
          record = null;
        }

        if (record) {
          await record.update((mutable) => {
            writeScheduleEventRaw(mutable._raw as RawRecord, event);
          });
          continue;
        }

        await collection.create((mutable) => {
          writeScheduleEventRaw(mutable._raw as RawRecord, event);
        });
      }
    });
  } catch (error) {
    console.log('Unable to persist schedule events to WatermelonDB.', error);
  }
}

async function persistUpsert(events: ScheduleEvent[]): Promise<void> {
  if (events.length === 0) {
    return;
  }

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<ScheduleEventModel>('schedule_events');

    await database.write(async () => {
      for (const event of events) {
        let record: ScheduleEventModel | null = null;
        try {
          record = await collection.find(event.id);
        } catch {
          record = null;
        }

        if (record) {
          await record.update((mutable) => {
            writeScheduleEventRaw(mutable._raw as RawRecord, event);
          });
          continue;
        }

        await collection.create((mutable) => {
          writeScheduleEventRaw(mutable._raw as RawRecord, event);
        });
      }
    });
  } catch (error) {
    console.log('Unable to upsert schedule events to WatermelonDB.', error);
  }
}

export async function listScheduleEvents(filters?: {
  from?: string;
  to?: string;
  provider_id?: string;
}): Promise<ScheduleEvent[]> {
  await hydrateCache();

  const fromTime = filters?.from ? toTimestamp(filters.from) : Number.NEGATIVE_INFINITY;
  const toTime = filters?.to ? toTimestamp(filters.to) : Number.POSITIVE_INFINITY;

  return Array.from(scheduleCache.values())
    .filter((event) => {
      const startsAt = toTimestamp(event.starts_at);
      if (startsAt < fromTime || startsAt > toTime) {
        return false;
      }
      if (filters?.provider_id && event.provider_id !== filters.provider_id) {
        return false;
      }
      return true;
    })
    .sort((a, b) => toTimestamp(a.starts_at) - toTimestamp(b.starts_at));
}

export async function replaceScheduleEvents(events: ScheduleEvent[]): Promise<void> {
  await hydrateCache();
  scheduleCache.clear();
  for (const event of events) {
    scheduleCache.set(event.id, event);
  }
  await persistReplace(events);
}

export async function upsertScheduleEvents(events: ScheduleEvent[]): Promise<void> {
  await hydrateCache();
  for (const event of events) {
    scheduleCache.set(event.id, event);
  }
  await persistUpsert(events);
}
