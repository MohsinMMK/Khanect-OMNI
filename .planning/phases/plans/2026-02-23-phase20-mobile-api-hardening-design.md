# Phase 20: Mobile API Hardening - Design Document
Last Updated: 2026-02-26


> **Status:** Design Complete → Ready for Implementation

## Goal

Create mobile-safe APIs optimized for bandwidth, battery, and offline sync constraints. Ensure delta sync, secure uploads, and reliable push notifications.

## Context

- Mobile apps (patient and staff) need efficient data sync
- Bandwidth constraints in hospital environments
- Battery optimization critical for bedside workflows
- Offline-first architecture with conflict resolution

## Key Design Decisions

### 1. Delta Sync API
- Returns only changed data since last sync
- Supports pagination with cursor-based navigation
- Tenant-scoped with strict RLS enforcement
- Compression for large payloads

### 2. Upload API
- Chunked uploads for large files (documents, images)
- Size and type validation before processing
- Virus scanning integration point
- Direct-to-storage with presigned URLs

### 3. Push Notification Pipeline
- Multi-provider support (FCM for Android, APNs for iOS)
- Retry logic with exponential backoff
- Invalid token cleanup
- Delivery tracking

### 4. Security
- All endpoints require authentication
- Tenant isolation at API gateway
- Rate limiting per device
- Request signing for sensitive operations

## API Endpoints

| Endpoint | Purpose |
|----------|---------|
| `POST /api/v1/mobile/sync` | Delta sync for entities |
| `POST /api/v1/mobile/upload` | Chunked file upload |
| `GET /api/v1/mobile/upload/:id/status` | Upload status check |
| `POST /api/v1/mobile/push/register` | Register push token |
| `POST /api/v1/mobile/push/unregister` | Unregister push token |

## Exit Criteria

1. ✅ Delta sync returns stable, paginated, tenant-scoped data
2. ✅ Upload route validates size/type and enforces auth + tenant checks
3. ✅ Push pipeline handles retries and invalid tokens safely
4. ✅ Offline conflict resolution strategy documented

## Trade-offs

| Approach | Pros | Cons | Decision |
|----------|------|------|----------|
| WebSocket sync | Real-time | Battery drain | ❌ Use polling with backoff |
| JSON delta | Simple | Larger payload | ✅ Use with compression |
| Binary delta | Smaller | Complex | ❌ Not needed yet |

---

**Next Step:** Create implementation plan

