import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const staffDbSchema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'tasks',
      columns: [
        { name: 'tenant_id', type: 'string', isIndexed: true },
        { name: 'assigned_to', type: 'string', isIndexed: true },
        { name: 'created_by', type: 'string' },
        { name: 'title', type: 'string' },
        { name: 'description', type: 'string', isOptional: true },
        { name: 'priority', type: 'string', isIndexed: true },
        { name: 'status', type: 'string', isIndexed: true },
        { name: 'due_at', type: 'string', isOptional: true },
        { name: 'completed_at', type: 'string', isOptional: true },
        { name: 'created_at_iso', type: 'string' },
        { name: 'updated_at_iso', type: 'string' },
      ],
    }),
    tableSchema({
      name: 'alerts',
      columns: [
        { name: 'type', type: 'string' },
        { name: 'severity', type: 'string', isIndexed: true },
        { name: 'title', type: 'string' },
        { name: 'description', type: 'string' },
        { name: 'created_at_iso', type: 'string', isIndexed: true },
        { name: 'entity_id', type: 'string', isIndexed: true },
        { name: 'entity_type', type: 'string', isIndexed: true },
      ],
    }),
    tableSchema({
      name: 'schedule_events',
      columns: [
        { name: 'kind', type: 'string', isIndexed: true },
        { name: 'starts_at', type: 'string', isIndexed: true },
        { name: 'ends_at', type: 'string' },
        { name: 'status', type: 'string', isIndexed: true },
        { name: 'title', type: 'string' },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'patient_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'provider_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'assignee_id', type: 'string', isOptional: true, isIndexed: true },
      ],
    }),
    tableSchema({
      name: 'sync_queue',
      columns: [
        { name: 'entity_type', type: 'string', isIndexed: true },
        { name: 'entity_id', type: 'string', isIndexed: true },
        { name: 'operation', type: 'string', isIndexed: true },
        { name: 'payload', type: 'string' },
        { name: 'status', type: 'string', isIndexed: true },
        { name: 'attempts', type: 'number' },
        { name: 'last_error', type: 'string', isOptional: true },
        { name: 'next_attempt_at', type: 'string', isOptional: true, isIndexed: true },
        { name: 'created_at_iso', type: 'string', isIndexed: true },
        { name: 'updated_at_iso', type: 'string' },
      ],
    }),
  ],
});
