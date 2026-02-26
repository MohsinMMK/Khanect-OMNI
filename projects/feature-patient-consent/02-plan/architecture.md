# Architecture: Patient Consent
Last Updated: 2026-02-26


> GSD Phase: 02-Plan

## System Design

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│   Mobile App    │      │   Backend API    │      │   Database      │
│  (Expo/RN)      │──────▶│  (Next.js)       │──────▶│  (Supabase)     │
│                 │      │                  │      │                 │
│ ConsentScreen   │      │ POST /api/v1/    │      │ consent_        │
│ SignaturePad    │      │      consent     │      │ artifacts       │
│ OfflineQueue    │      │                  │      │ audit_logs      │
└─────────────────┘      └──────────────────┘      └─────────────────┘
```

## API Contract

### POST /api/v1/abdm/consent
```typescript
// Request
{
  patient_id: string;
  purpose: string;
  data_categories: string[];
  signature_image: string; // base64
  device_info: {
    platform: 'ios' | 'android';
    version: string;
  }
}

// Response
{
  consent_id: string;
  status: 'active' | 'expired' | 'revoked';
  created_at: string;
  audit_trail: AuditEntry[];
}
```

## Database Schema

```sql
-- consent_artifacts
CREATE TABLE consent_artifacts (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL,
  purpose TEXT NOT NULL,
  signature_url TEXT,
  status consent_status DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  FOREIGN KEY (patient_id) REFERENCES patients(id)
);
```

## Worktree Configuration

| Skill | Worktree | Branch | Isolation |
|-------|----------|--------|-----------|
| superpowers | backend | feat/consent-api | Only FHIR/DB code |
| superdesign | shared-ui | feat/signature-pad | Only design system |
| frontend-design | mobile-app | feat/consent-screen | Only patient mobile |

## Estimated Tokens per Context

- backend: ~6,000 tokens (API + DB)
- shared-ui: ~3,000 tokens (signature component)
- mobile-app: ~5,000 tokens (screen + logic)

**Total**: ~14,000 tokens vs 50,000+ full codebase

