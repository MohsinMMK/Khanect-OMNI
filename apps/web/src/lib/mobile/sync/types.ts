/**
 * Mobile Delta Sync Types
 * 
 * Type definitions for the mobile delta sync API.
 * Supports offline-first mobile clients with efficient
 * bandwidth and battery usage.
 */

/**
 * Request body for delta sync
 */
export interface SyncRequest {
  /** ISO timestamp of last successful sync - fetch changes since this time */
  last_sync_at?: string;
  /** Entities to sync: 'patients', 'appointments', 'tasks', 'staff' */
  entities: string[];
  /** Maximum records per entity (default: 100, max: 500) */
  limit?: number;
  /** Pagination cursor for large datasets */
  cursor?: string;
}

/**
 * Response body for delta sync
 */
export interface SyncResponse {
  /** Updated/created records grouped by entity */
  data: Record<string, unknown[]>;
  /** Deleted record IDs grouped by entity */
  deleted: Record<string, string[]>;
  /** Whether more data is available for pagination */
  has_more: boolean;
  /** Pagination cursor for next request */
  next_cursor?: string;
  /** Server timestamp of this sync (use as next last_sync_at) */
  sync_timestamp: string;
}

/**
 * Database record for tracking sync state per user/entity
 */
export interface SyncCheckpoint {
  id: string;
  user_id: string;
  tenant_id: string;
  entity: string;
  last_sync_at: string;
  cursor?: string;
  created_at: string;
}

/**
 * Supported entity types for delta sync
 */
export const SYNC_ENTITIES = ['patients', 'appointments', 'tasks', 'staff'] as const;

export type SyncEntity = typeof SYNC_ENTITIES[number];
