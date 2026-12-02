import { Database } from '@nozbe/watermelondb';
import { Platform } from 'react-native';
import { staffDbMigrations } from './migrations';
import { staffDbModels } from './models';
import { staffDbSchema } from './schema';

let staffDatabase: Database | null = null;
let bootstrapAttempted = false;

export function getStaffDatabase(): Database | null {
  if (staffDatabase) {
    return staffDatabase;
  }

  if (bootstrapAttempted) {
    return null;
  }

  bootstrapAttempted = true;

  try {
    let adapter;
    if (Platform.OS === 'web') {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const LokiJSAdapter = require('@nozbe/watermelondb/adapters/lokijs').default;
      adapter = new LokiJSAdapter({
        schema: staffDbSchema,
        migrations: staffDbMigrations,
        useWebWorker: false,
        useIncrementalIndexedDB: false,
      });
    } else {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const SQLiteAdapter = require('@nozbe/watermelondb/adapters/sqlite').default;
      adapter = new SQLiteAdapter({
        schema: staffDbSchema,
        migrations: staffDbMigrations,
        onSetUpError: (error: unknown) => {
          console.log('WatermelonDB setup failed. Falling back to memory cache.', error);
        },
      });
    }

    staffDatabase = new Database({
      adapter,
      modelClasses: staffDbModels,
    });
  } catch (error) {
    console.log('WatermelonDB bootstrap unavailable. Using memory cache only.', error);
    staffDatabase = null;
  }

  return staffDatabase;
}
