import { addColumns, schemaMigrations } from '@nozbe/watermelondb/Schema/migrations';

/**
 * WatermelonDB schema migrations for the staff app.
 *
 * Every bump of `staffDbSchema.version` MUST add a step here; without a
 * migration path WatermelonDB resets the whole database on upgrade, which
 * would silently drop unsynced offline work.
 */
export const staffDbMigrations = schemaMigrations({
  migrations: [
    {
      // v5: record who queued each offline sync item so the worker never
      // replays one user's queued writes under another user's session.
      toVersion: 5,
      steps: [
        addColumns({
          table: 'sync_queue',
          columns: [
            { name: 'staff_id', type: 'string', isOptional: true, isIndexed: true },
            { name: 'tenant_id', type: 'string', isOptional: true, isIndexed: true },
          ],
        }),
      ],
    },
  ],
});
