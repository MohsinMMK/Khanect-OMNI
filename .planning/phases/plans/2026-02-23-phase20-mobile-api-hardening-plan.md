# Phase 20: Mobile API Hardening - Implementation Plan
Last Updated: 2026-02-26


> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Create mobile-safe APIs for bandwidth, battery, and offline sync constraints

**Architecture:** Next.js API routes with delta sync, chunked uploads, push notifications

**Tech Stack:** Next.js 16, Supabase, TypeScript, Zod

---

## Task 1: Create Delta Sync API

**Files:**
- Create: `apps/web/app/api/v1/mobile/sync/route.ts`
- Create: `apps/web/lib/mobile/sync/delta-sync.ts`
- Create: `apps/web/lib/mobile/sync/types.ts`

**Step 1: Create sync types**

```typescript
// apps/web/lib/mobile/sync/types.ts
export interface SyncRequest {
  last_sync_at?: string;
  entities: string[]; // 'patients', 'appointments', 'tasks'
  limit?: number;
  cursor?: string;
}

export interface SyncResponse {
  data: Record<string, unknown[]>;
  deleted: Record<string, string[]>; // IDs of deleted records
  has_more: boolean;
  next_cursor?: string;
  sync_timestamp: string;
}

export interface SyncCheckpoint {
  id: string;
  user_id: string;
  tenant_id: string;
  entity: string;
  last_sync_at: string;
  cursor?: string;
  created_at: string;
}
```

**Step 2: Create delta sync logic**

```typescript
// apps/web/lib/mobile/sync/delta-sync.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import type { SyncRequest, SyncResponse } from './types';

const ENTITIES = ['patients', 'appointments', 'tasks', 'staff'] as const;

export async function getDeltaSync(
  tenantId: string,
  request: SyncRequest
): Promise<SyncResponse> {
  const supabase = createRouteHandlerClient({ cookies });
  const lastSync = request.last_sync_at || '1970-01-01T00:00:00Z';
  const limit = request.limit || 100;
  
  const result: SyncResponse = {
    data: {},
    deleted: {},
    has_more: false,
    sync_timestamp: new Date().toISOString(),
  };

  for (const entity of request.entities) {
    if (!ENTITIES.includes(entity as typeof ENTITIES[number])) continue;

    // Fetch updated records
    const { data: updates, error } = await supabase
      .from(entity)
      .select('*')
      .eq('tenant_id', tenantId)
      .gt('updated_at', lastSync)
      .order('updated_at', { ascending: true })
      .limit(limit);

    if (error) throw error;

    // Fetch deleted records (soft deletes)
    const { data: deletes } = await supabase
      .from(`${entity}_deleted`)
      .select('id')
      .eq('tenant_id', tenantId)
      .gt('deleted_at', lastSync);

    result.data[entity] = updates || [];
    result.deleted[entity] = (deletes || []).map(d => d.id);
    
    if ((updates?.length || 0) >= limit) {
      result.has_more = true;
    }
  }

  return result;
}
```

**Step 3: Create API route**

```typescript
// apps/web/app/api/v1/mobile/sync/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { getDeltaSync } from '@/lib/mobile/sync/delta-sync';

const syncRequestSchema = z.object({
  last_sync_at: z.string().datetime().optional(),
  entities: z.array(z.enum(['patients', 'appointments', 'tasks', 'staff'])),
  limit: z.number().min(1).max(500).optional(),
  cursor: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    // Auth check
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's tenant
    const { data: userData } = await supabase
      .from('users')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    if (!userData?.tenant_id) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 403 });
    }

    // Validate request
    const body = await request.json();
    const validated = syncRequestSchema.parse(body);

    // Get delta
    const result = await getDeltaSync(userData.tenant_id, validated);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Sync error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

**Step 4: Commit**

```bash
git add apps/web/lib/mobile/sync/ apps/web/app/api/v1/mobile/sync/
git commit -m "feat: implement delta sync API for mobile"
```

---

## Task 2: Create Chunked Upload API

**Files:**
- Create: `apps/web/app/api/v1/mobile/upload/route.ts`
- Create: `apps/web/app/api/v1/mobile/upload/[id]/status/route.ts`
- Create: `apps/web/lib/mobile/upload/chunked-upload.ts`

**Step 1: Create upload types and logic**

```typescript
// apps/web/lib/mobile/upload/chunked-upload.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export interface UploadSession {
  id: string;
  tenant_id: string;
  user_id: string;
  filename: string;
  mime_type: string;
  size: number;
  chunks_total: number;
  chunks_received: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  storage_path?: string;
  created_at: string;
  updated_at: string;
}

const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'application/pdf',
  'text/plain', 'application/json'
];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB chunks

export async function createUploadSession(
  tenantId: string,
  userId: string,
  metadata: { filename: string; mime_type: string; size: number }
): Promise<UploadSession> {
  const supabase = createRouteHandlerClient({ cookies });

  // Validate
  if (!ALLOWED_MIME_TYPES.includes(metadata.mime_type)) {
    throw new Error('Invalid file type');
  }
  if (metadata.size > MAX_FILE_SIZE) {
    throw new Error('File too large');
  }

  const chunksTotal = Math.ceil(metadata.size / CHUNK_SIZE);

  const { data, error } = await supabase
    .from('upload_sessions')
    .insert({
      tenant_id: tenantId,
      user_id: userId,
      filename: metadata.filename,
      mime_type: metadata.mime_type,
      size: metadata.size,
      chunks_total: chunksTotal,
      chunks_received: 0,
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getPresignedUploadUrl(
  sessionId: string,
  chunkIndex: number
): Promise<string> {
  const supabase = createRouteHandlerClient({ cookies });
  
  const path = `uploads/${sessionId}/chunk-${chunkIndex}`;
  
  const { data, error } = await supabase.storage
    .from('mobile-uploads')
    .createSignedUploadUrl(path);

  if (error) throw error;
  return data.signedUrl;
}
```

**Step 2: Create upload API routes**

```typescript
// apps/web/app/api/v1/mobile/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { createUploadSession, getPresignedUploadUrl } from '@/lib/mobile/upload/chunked-upload';

const initUploadSchema = z.object({
  filename: z.string().min(1).max(255),
  mime_type: z.string(),
  size: z.number().min(1),
});

// Initialize upload session
export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    if (!userData?.tenant_id) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 403 });
    }

    const body = await request.json();
    const validated = initUploadSchema.parse(body);

    const session = await createUploadSession(
      userData.tenant_id,
      user.id,
      validated
    );

    // Generate presigned URLs for first batch of chunks
    const urls = await Promise.all(
      Array.from({ length: Math.min(session.chunks_total, 5) }, (_, i) =>
        getPresignedUploadUrl(session.id, i)
      )
    );

    return NextResponse.json({
      session_id: session.id,
      chunk_size: 5 * 1024 * 1024,
      chunks_total: session.chunks_total,
      upload_urls: urls.map((url, i) => ({ chunk_index: i, url })),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Upload init error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

```typescript
// apps/web/app/api/v1/mobile/upload/[id]/status/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: session } = await supabase
      .from('upload_sessions')
      .select('*')
      .eq('id', params.id)
      .eq('user_id', user.id)
      .single();

    if (!session) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({
      session_id: session.id,
      status: session.status,
      progress: {
        chunks_total: session.chunks_total,
        chunks_received: session.chunks_received,
        percentage: Math.round((session.chunks_received / session.chunks_total) * 100),
      },
      file: {
        filename: session.filename,
        size: session.size,
        mime_type: session.mime_type,
      },
    });
  } catch (error) {
    console.error('Upload status error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

**Step 3: Commit**

```bash
git add apps/web/lib/mobile/upload/ apps/web/app/api/v1/mobile/upload/
git commit -m "feat: implement chunked upload API for mobile"
```

---

## Task 3: Create Push Notification Pipeline

**Files:**
- Create: `apps/web/lib/notifications/push.ts`
- Create: `apps/web/app/api/v1/mobile/push/register/route.ts`
- Create: `apps/web/app/api/v1/mobile/push/unregister/route.ts`
- Create: `apps/web/app/api/v1/mobile/push/send/route.ts` (internal)

**Step 1: Create push notification service**

```typescript
// apps/web/lib/notifications/push.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export interface PushToken {
  id: string;
  user_id: string;
  tenant_id: string;
  token: string;
  platform: 'ios' | 'android' | 'web';
  device_info?: Record<string, string>;
  last_used_at: string;
  created_at: string;
}

export interface PushMessage {
  title: string;
  body: string;
  data?: Record<string, unknown>;
  priority?: 'normal' | 'high';
}

// Register push token
export async function registerPushToken(
  userId: string,
  tenantId: string,
  token: string,
  platform: 'ios' | 'android' | 'web',
  deviceInfo?: Record<string, string>
): Promise<void> {
  const supabase = createRouteHandlerClient({ cookies });

  // Deactivate old tokens for same device (if device_id provided)
  if (deviceInfo?.device_id) {
    await supabase
      .from('push_tokens')
      .update({ is_active: false })
      .eq('user_id', userId)
      .eq('device_info->device_id', deviceInfo.device_id);
  }

  const { error } = await supabase
    .from('push_tokens')
    .upsert({
      user_id: userId,
      tenant_id: tenantId,
      token,
      platform,
      device_info: deviceInfo,
      is_active: true,
      last_used_at: new Date().toISOString(),
    }, {
      onConflict: 'token',
    });

  if (error) throw error;
}

// Unregister push token
export async function unregisterPushToken(
  userId: string,
  token: string
): Promise<void> {
  const supabase = createRouteHandlerClient({ cookies });

  const { error } = await supabase
    .from('push_tokens')
    .update({ is_active: false })
    .eq('user_id', userId)
    .eq('token', token);

  if (error) throw error;
}

// Send push notification (simplified - would integrate with FCM/APNs)
export async function sendPushNotification(
  userId: string,
  message: PushMessage
): Promise<{ sent: number; failed: number }> {
  const supabase = createRouteHandlerClient({ cookies });

  // Get active tokens
  const { data: tokens } = await supabase
    .from('push_tokens')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true);

  if (!tokens?.length) {
    return { sent: 0, failed: 0 };
  }

  // Queue notifications for delivery
  const notifications = tokens.map(token => ({
    user_id: userId,
    token: token.token,
    platform: token.platform,
    title: message.title,
    body: message.body,
    data: message.data,
    priority: message.priority || 'normal',
    status: 'pending',
    retry_count: 0,
  }));

  const { error } = await supabase
    .from('push_notification_queue')
    .insert(notifications);

  if (error) throw error;

  return { sent: tokens.length, failed: 0 };
}

// Cleanup invalid tokens
export async function cleanupInvalidTokens(
  invalidTokens: string[]
): Promise<void> {
  const supabase = createRouteHandlerClient({ cookies });

  const { error } = await supabase
    .from('push_tokens')
    .update({ is_active: false, invalid_at: new Date().toISOString() })
    .in('token', invalidTokens);

  if (error) throw error;
}
```

**Step 2: Create push API routes**

```typescript
// apps/web/app/api/v1/mobile/push/register/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { registerPushToken } from '@/lib/notifications/push';

const registerSchema = z.object({
  token: z.string().min(1),
  platform: z.enum(['ios', 'android', 'web']),
  device_info: z.record(z.string()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    if (!userData?.tenant_id) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 403 });
    }

    const body = await request.json();
    const validated = registerSchema.parse(body);

    await registerPushToken(
      user.id,
      userData.tenant_id,
      validated.token,
      validated.platform,
      validated.device_info
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Push register error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

```typescript
// apps/web/app/api/v1/mobile/push/unregister/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { unregisterPushToken } from '@/lib/notifications/push';

const unregisterSchema = z.object({
  token: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validated = unregisterSchema.parse(body);

    await unregisterPushToken(user.id, validated.token);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Push unregister error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

**Step 3: Commit**

```bash
git add apps/web/lib/notifications/ apps/web/app/api/v1/mobile/push/
git commit -m "feat: implement push notification pipeline for mobile"
```

---

## Task 4: Create Database Migrations for Mobile APIs

**Files:**
- Create: `supabase/migrations/007_mobile_sync.sql`
- Create: `supabase/migrations/008_push_notifications.sql`

**Step 1: Create mobile sync tables**

```sql
-- supabase/migrations/007_mobile_sync.sql

-- Upload sessions for chunked uploads
CREATE TABLE upload_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  chunks_total INTEGER NOT NULL,
  chunks_received INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  storage_path TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE upload_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own uploads" ON upload_sessions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create uploads" ON upload_sessions
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Sync checkpoints for delta tracking
CREATE TABLE sync_checkpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  device_id TEXT,
  entity TEXT NOT NULL,
  last_sync_at TIMESTAMPTZ DEFAULT '1970-01-01T00:00:00Z',
  cursor TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, device_id, entity)
);

ALTER TABLE sync_checkpoints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own checkpoints" ON sync_checkpoints
  FOR ALL USING (user_id = auth.uid());

-- Deleted records tracking for soft deletes
CREATE TABLE patients_deleted (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE appointments_deleted (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  deleted_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_upload_sessions_user ON upload_sessions(user_id);
CREATE INDEX idx_upload_sessions_tenant ON upload_sessions(tenant_id);
CREATE INDEX idx_sync_checkpoints_user ON sync_checkpoints(user_id);
```

**Step 2: Create push notification tables**

```sql
-- supabase/migrations/008_push_notifications.sql

-- Push tokens
CREATE TABLE push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
  device_info JSONB,
  is_active BOOLEAN DEFAULT true,
  last_used_at TIMESTAMPTZ DEFAULT now(),
  invalid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own tokens" ON push_tokens
  FOR ALL USING (user_id = auth.uid());

-- Push notification queue
CREATE TABLE push_notification_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  platform TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  data JSONB,
  priority TEXT DEFAULT 'normal',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'failed', 'retrying')),
  retry_count INTEGER DEFAULT 0,
  error_message TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE push_notification_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON push_notification_queue
  FOR SELECT USING (user_id = auth.uid());

-- Indexes
CREATE INDEX idx_push_tokens_user ON push_tokens(user_id);
CREATE INDEX idx_push_tokens_active ON push_tokens(token) WHERE is_active = true;
CREATE INDEX idx_push_queue_status ON push_notification_queue(status, retry_count);
CREATE INDEX idx_push_queue_user ON push_notification_queue(user_id);

-- Function to cleanup old notifications
CREATE OR REPLACE FUNCTION cleanup_old_notifications()
RETURNS void AS $$
BEGIN
  DELETE FROM push_notification_queue
  WHERE created_at < now() - interval '30 days'
    AND status IN ('sent', 'failed');
END;
$$ LANGUAGE plpgsql;
```

**Step 3: Commit**

```bash
git add supabase/migrations/007_mobile_sync.sql supabase/migrations/008_push_notifications.sql
git commit -m "feat: add database migrations for mobile sync and push notifications"
```

---

## Success Criteria Verification

| Criteria | Verification |
|----------|-------------|
| Delta sync works | `POST /api/v1/mobile/sync` returns changed data |
| Upload API works | `POST /api/v1/mobile/upload` creates session |
| Push registration works | `POST /api/v1/mobile/push/register` stores token |
| RLS enforced | All tables have tenant-scoped policies |

---

**Plan Complete!** Ready for execution via subagent-driven-development.

