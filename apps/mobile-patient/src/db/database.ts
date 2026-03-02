import { Database, Model } from '@nozbe/watermelondb';
import { Platform } from 'react-native';
import { patientDbSchema } from './schema';

class AppointmentModel extends Model {
  static table = 'appointments';
}

class SyncQueueModel extends Model {
  static table = 'sync_queue';
}

let patientDatabase: Database | null | undefined;

function createLokiAdapter() {
  // Use runtime require so native adapters are not eagerly loaded in incompatible runtimes.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const LokiJSAdapter = require('@nozbe/watermelondb/adapters/lokijs').default;
  return new LokiJSAdapter({
    schema: patientDbSchema,
    useWebWorker: false,
    useIncrementalIndexedDB: false,
  });
}

function createAdapter() {
  if (Platform.OS === 'web') {
    return createLokiAdapter();
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const SQLiteAdapter = require('@nozbe/watermelondb/adapters/sqlite').default;
    return new SQLiteAdapter({
      schema: patientDbSchema,
      onSetUpError(error: unknown) {
        console.warn('mobile-patient: WatermelonDB SQLite setup failed, falling back to LokiJS', error);
      },
    });
  } catch (error) {
    console.warn('mobile-patient: Unable to initialize WatermelonDB SQLite adapter', error);
    return createLokiAdapter();
  }
}

export function initializePatientDatabase(): Database | null {
  if (patientDatabase !== undefined) {
    return patientDatabase;
  }

  try {
    patientDatabase = new Database({
      adapter: createAdapter(),
      modelClasses: [AppointmentModel, SyncQueueModel],
    });
  } catch (error) {
    console.warn('mobile-patient: WatermelonDB bootstrap failed', error);
    patientDatabase = null;
  }

  return patientDatabase;
}
