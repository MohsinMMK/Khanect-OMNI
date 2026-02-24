/**
 * Mobile Delta Sync API Route
 * 
 * POST /api/v1/mobile/sync
 * 
 * Returns delta changes for specified entities since last sync timestamp.
 * Supports offline-first mobile clients with bandwidth-efficient sync.
 * 
 * Request Body:
 * - last_sync_at: ISO timestamp of last successful sync
 * - entities: Array of entities to sync ('patients', 'appointments', 'tasks', 'staff')
 * - limit: Max records per entity (1-500, default: 100)
 * - cursor: Pagination cursor for large datasets
 * 
 * Response:
 * - data: Updated/created records grouped by entity
 * - deleted: Deleted record IDs grouped by entity
 * - has_more: Whether more data is available
 * - next_cursor: Pagination cursor for next request
 * - sync_timestamp: Server timestamp (use as next last_sync_at)
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getDeltaSync } from '@/lib/mobile/sync/delta-sync'
import { withApiTelemetry } from '@/lib/observability/api-telemetry'

/**
 * Zod schema for sync request validation
 */
const syncRequestSchema = z.object({
  last_sync_at: z.string().datetime().optional(),
  entities: z.array(
    z.enum(['patients', 'appointments', 'tasks', 'staff'])
  ).min(1, 'At least one entity is required'),
  limit: z.number().min(1).max(500).optional(),
  cursor: z.string().optional(),
});

export type SyncRequestBody = z.infer<typeof syncRequestSchema>;

/**
 * POST handler for delta sync
 */
export async function POST(request: NextRequest) {
  return withApiTelemetry(
    {
      route: '/api/v1/mobile/sync',
      method: 'POST',
      captureSentry: true,
    },
    async () => {
      try {
        const supabase = await createClient();

        // Validate authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError || !user) {
          return NextResponse.json(
            { 
              error: { 
                code: 'UNAUTHORIZED', 
                message: 'Authentication required' 
              } 
            },
            { status: 401 }
          );
        }

        // Get user's tenant for isolation
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('tenant_id, role')
          .eq('id', user.id)
          .single();

        if (userError || !userData?.tenant_id) {
          return NextResponse.json(
            { 
              error: { 
                code: 'TENANT_NOT_FOUND', 
                message: 'User tenant not found' 
              } 
            },
            { status: 403 }
          );
        }

        // Parse and validate request body
        const body = await request.json();
        const validationResult = syncRequestSchema.safeParse(body);

        if (!validationResult.success) {
          return NextResponse.json(
            { 
              error: { 
                code: 'VALIDATION_ERROR', 
                message: 'Invalid request body',
                details: validationResult.error.issues 
              } 
            },
            { status: 400 }
          );
        }

        const validated = validationResult.data;

        // Execute delta sync
        const result = await getDeltaSync(userData.tenant_id, validated);

        return NextResponse.json(result);

      } catch (error) {
        console.error('Delta sync error:', error);
        
        return NextResponse.json(
          { 
            error: { 
              code: 'INTERNAL_ERROR', 
              message: 'An unexpected error occurred during sync' 
            } 
          },
          { status: 500 }
        );
      }
    }
  )
}
