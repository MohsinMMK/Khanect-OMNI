import { getStaffDatabase } from './database';
import { resetRepositoryCaches } from './repositories/utils';

/**
 * Permanently delete all locally stored staff data: every WatermelonDB table
 * (patients, vitals, notes, medications, tasks, offline sync queue, …) and the
 * repositories' in-memory caches.
 *
 * Used by End Shift on shared ward devices. The SQLite database is not
 * encrypted, so PHI must not outlive the shift. In-memory caches are always
 * cleared, even if the database reset fails, and the failure is re-thrown so
 * the caller can tell the user the wipe did not complete.
 */
export async function wipeStaffLocalData(): Promise<void> {
  try {
    const database = getStaffDatabase();
    if (database) {
      await database.write(async () => {
        await database.unsafeResetDatabase();
      });
    }
  } finally {
    resetRepositoryCaches();
  }
}
