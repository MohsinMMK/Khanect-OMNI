/**
 * Mobile Delta Sync Logic
 * 
 * Core logic for computing delta changes for mobile sync.
 * Fetches only records changed since last sync, handles soft deletes,
 * and enforces tenant isolation.
 */

import { createClient } from '@/lib/supabase/server'
import type { SyncRequest, SyncResponse, SyncEntity } from './types'
import { SYNC_ENTITIES } from './types'

/**
 * Maximum records per entity in a single sync request
 */
const DEFAULT_LIMIT = 100;
const MAX_LIMIT = 500;

/**
 * Get delta changes for mobile sync
 * 
 * @param tenantId - Tenant ID for isolation
 * @param request - Sync request parameters
 * @returns Delta sync response with changes and deleted IDs
 */
export async function getDeltaSync(
  tenantId: string,
  request: SyncRequest
): Promise<SyncResponse> {
  const supabase = await createClient();
  
  // Default to epoch if no last_sync_at provided
  const lastSync = request.last_sync_at || '1970-01-01T00:00:00Z';
  
  // Clamp limit between 1 and MAX_LIMIT
  const limit = Math.min(
    Math.max(request.limit || DEFAULT_LIMIT, 1),
    MAX_LIMIT
  );

  const result: SyncResponse = {
    data: {},
    deleted: {},
    has_more: false,
    sync_timestamp: new Date().toISOString(),
  };

  // Process each requested entity
  for (const entity of request.entities) {
    // Skip unsupported entities
    if (!SYNC_ENTITIES.includes(entity as SyncEntity)) {
      continue;
    }

    const typedEntity = entity as SyncEntity;

    // Fetch updated/created records since last sync
    const { data: updates, error: updatesError } = await supabase
      .from(typedEntity)
      .select('*')
      .eq('tenant_id', tenantId)
      .gt('updated_at', lastSync)
      .order('updated_at', { ascending: true })
      .limit(limit);

    if (updatesError) {
      throw new Error(`Failed to fetch ${typedEntity}: ${updatesError.message}`);
    }

    // Fetch soft-deleted records since last sync
    // Deleted records are tracked in {entity}_deleted tables
    const deletedTable = `${typedEntity}_deleted`;
    const { data: deletes, error: deletesError } = await supabase
      .from(deletedTable)
      .select('id')
      .eq('tenant_id', tenantId)
      .gt('deleted_at', lastSync);

    // Soft deletes table may not exist for all entities
    // Only include if query succeeds
    if (!deletesError && deletes) {
      result.deleted[typedEntity] = deletes.map((d) => d.id as string);
    } else {
      result.deleted[typedEntity] = [];
    }

    // Store updates
    result.data[typedEntity] = updates || [];

    // Check if we hit the limit (indicates more data available)
    if ((updates?.length || 0) >= limit) {
      result.has_more = true;
      // Generate next cursor based on last record's updated_at
      const lastRecord = updates?.[updates.length - 1];
      if (lastRecord?.updated_at) {
        result.next_cursor = Buffer.from(
          JSON.stringify({
            entity: typedEntity,
            updated_at: lastRecord.updated_at,
          })
        ).toString('base64');
      }
    }
  }

  return result;
}

/**
 * Validate that entities list contains only supported types
 * 
 * @param entities - Array of entity names
 * @returns Filtered array of valid entities
 */
export function validateEntities(entities: string[]): SyncEntity[] {
  return entities.filter((e): e is SyncEntity => 
    SYNC_ENTITIES.includes(e as SyncEntity)
  );
}
