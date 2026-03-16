# Secret Rotation Guide

Two secrets need to be replaced in `.env.local`:

## 1. SUPABASE_SERVICE_ROLE_KEY

**Get new key:**
1. Go to https://app.supabase.com/project/kjbexhisqihsicrutmgc/settings/api
2. Click "Reveal" next to `service_role` secret
3. Click "Generate new secret"
4. Copy the new key

**Update:**
```bash
# Edit .env.local, replace:
SUPABASE_SERVICE_ROLE_KEY=REPLACE_WITH_NEW_KEY
# With the actual key
```

## 2. UPSTASH_REDIS_REST_TOKEN

**Get new token:**
1. Go to https://console.upstash.com/redis/kjbexhisqihsicrutmgc
2. Click "REST API" tab
3. Click "Regenerate" button
4. Copy the new token

**Update:**
```bash
# Edit .env.local, replace:
UPSTASH_REDIS_REST_TOKEN=REPLACE_WITH_NEW_TOKEN
# With the actual token
```

## Verify

```bash
pnpm dev
```

If it starts without errors, you're good to go.
