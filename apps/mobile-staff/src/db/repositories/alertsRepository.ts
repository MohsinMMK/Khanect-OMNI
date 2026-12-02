import type { MobileAlert as Alert } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { AlertModel } from '../models';
import { asString, RawRecord, toTimestamp, registerRepositoryCache } from './utils';

// Re-export the shared contract type for consumers that import Alert from here
export type { MobileAlert as Alert } from '@khanect/data-layer';

function parseAlert(raw: RawRecord): Alert | null {
  const id = asString(raw.id);
  const type = asString(raw.type);
  const severity = asString(raw.severity);
  const title = asString(raw.title);
  const description = asString(raw.description);
  const createdAt = asString(raw.created_at_iso);
  const entityId = asString(raw.entity_id);
  const entityType = asString(raw.entity_type);

  if (!id || !type || !severity || !title || !description || !createdAt || !entityId || !entityType) {
    return null;
  }

  // Validate severity against shared contract enum; fall back to 'low' for unknown values
  const validSeverities = ['low', 'medium', 'high', 'urgent'] as const;
  type Severity = typeof validSeverities[number];
  const normalizedSeverity: Severity = validSeverities.includes(severity as Severity)
    ? (severity as Severity)
    : 'low';

  return {
    id,
    type,
    severity: normalizedSeverity,
    title,
    description,
    createdAt,
    entityId,
    entityType,
  };
}

function writeAlertRaw(raw: RawRecord, alert: Alert): void {
  raw.id = alert.id;
  raw.type = alert.type;
  raw.severity = alert.severity;
  raw.title = alert.title;
  raw.description = alert.description;
  raw.created_at_iso = alert.createdAt;
  raw.entity_id = alert.entityId;
  raw.entity_type = alert.entityType;
}

const alertCache = new Map<string, Alert>();
let hydrated = false;
registerRepositoryCache(() => {
  alertCache.clear();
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
    const records = await database.get<AlertModel>('alerts').query().fetch();
    for (const record of records) {
      const alert = parseAlert(record._raw as RawRecord);
      if (alert) {
        alertCache.set(alert.id, alert);
      }
    }
  } catch (error) {
    console.log('Unable to hydrate alerts cache from WatermelonDB.', error);
  }
}

async function persistReplace(alerts: Alert[]): Promise<void> {
  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<AlertModel>('alerts');
    const keepIds = new Set(alerts.map((alert) => alert.id));

    await database.write(async () => {
      const existing = await collection.query().fetch();
      for (const record of existing) {
        if (!keepIds.has(record.id)) {
          await record.destroyPermanently();
        }
      }

      for (const alert of alerts) {
        let record: AlertModel | null = null;
        try {
          record = await collection.find(alert.id);
        } catch {
          record = null;
        }

        if (record) {
          await record.update((mutable) => {
            writeAlertRaw(mutable._raw as RawRecord, alert);
          });
          continue;
        }

        await collection.create((mutable) => {
          writeAlertRaw(mutable._raw as RawRecord, alert);
        });
      }
    });
  } catch (error) {
    console.log('Unable to persist alerts to WatermelonDB.', error);
  }
}

export async function listAlerts(): Promise<Alert[]> {
  await hydrateCache();
  return Array.from(alertCache.values()).sort((a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt));
}

export async function replaceAlerts(alerts: Alert[]): Promise<void> {
  await hydrateCache();
  alertCache.clear();
  for (const alert of alerts) {
    alertCache.set(alert.id, alert);
  }
  await persistReplace(alerts);
}
