# ABDM Adapter Core

ABDM (Ayushman Bharat Digital Mission) integration service for Khanect Omni Health platform.

## Overview

This service provides integration with India's national health data interoperability framework, enabling:

- ABHA (Ayushman Bharat Health Account) management
- Consent management for health data exchange
- FHIR R4 data exchange
- Secure callback handling from ABDM Gateway

## Architecture

### Key Entities

| Entity | Description |
|--------|-------------|
| **ABHA** | Ayushman Bharat Health Account - patient identifier |
| **HIP** | Health Information Provider - we provide patient data |
| **HIU** | Health Information User - we consume external data |
| **Consent** | Patient authorization for data exchange |
| **Gateway** | ABDM central hub for routing requests |

### Service Components

```
abdm/
├── service.go       # Main service with API endpoints
├── types.go         # Request/response types and domain models
├── client.go        # ABDM HTTP client with retry logic
├── repository.go    # Database operations
├── security.go      # Signature verification and encryption
├── service_test.go  # Unit tests
└── migrations/      # Database migrations
```

## API Endpoints

### ABHA Management

| Method | Path | Description |
|--------|------|-------------|
| POST | `/abdm/abha/create` | Create new ABHA |
| POST | `/abdm/abha/link` | Link existing ABHA to patient |
| POST | `/abdm/abha/search` | Search ABHA by mobile/number |
| GET | `/abdm/abha/:id/status` | Check ABHA status |

### Consent Management

| Method | Path | Description |
|--------|------|-------------|
| POST | `/abdm/consent/request` | Request patient consent |
| GET | `/abdm/consent/:id/status` | Get consent status |
| POST | `/abdm/consent/:id/revoke` | Revoke consent |
| GET | `/abdm/consent/patient/:id` | List patient consents |

### Callbacks (from ABDM Gateway)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/abdm/callback/hip/consent` | Consent notification (HIP) |
| POST | `/abdm/callback/hip/data` | Data request (HIP) |
| POST | `/abdm/callback/hiu/notify` | Data available notification (HIU) |
| POST | `/abdm/callback/gateway/error` | Error responses |

## Configuration

### Environment Variables

```bash
ABDM_GATEWAY_URL=https://dev.abdm.gov.in/api
ABDM_CLIENT_ID=your-client-id
ABDM_CLIENT_SECRET=your-client-secret
ABDM_CM_SUFFIX=@sbx  # @abdm for production, @sbx for sandbox
# Local/sandbox: keep false unless ABDMCallbackKey is valid PEM.
# Only the exact value "false" disables verification, and it is ignored in
# production (Encore env type "production"): verification stays on there.
ABDM_ENABLE_CALLBACK_VERIFY=false
ABDM_HIP_ID=your-hip-id
ABDM_HIU_ID=your-hiu-id
ABDM_CALLBACK_BASE_URL=https://your-domain.com
# Comma-separated hosts allowed to receive HIP data pushes (dataPushUrl).
# "*.example.org" matches subdomains. Only https URLs are ever accepted.
# REQUIRED in production: when unset there, every data push is rejected.
ABDM_DATA_PUSH_ALLOWED_HOSTS=
```

### Secrets (Encore)

```go
ABDMClientID     string
ABDMClientSecret string
ABDMCallbackKey  string  // PEM-encoded ECDSA PKIX public key for callback verification
```

## Security Features

### Request Signing (Outgoing)

All outgoing requests to ABDM are signed using HMAC-SHA256:

```go
signature := security.SignRequest(body)
req.Header.Set("X-Signature", signature)
```

### Callback Verification (Incoming)

`ABDMCallbackKey` must be a PEM-encoded PKIX ECDSA public key, with a `-----BEGIN PUBLIC KEY-----` block. Do not use placeholder text, private keys, RSA keys, or escaped one-line PEM values without real newlines. If sandbox credentials are not available locally, keep `ABDM_ENABLE_CALLBACK_VERIFY=false` so startup does not try to decode the key.

Incoming callbacks (including gateway error callbacks) are verified using:
1. ECDSA signature verification (production)
2. HMAC signature verification (development), only when `ABDMClientSecret` is non-empty

Verification fails closed: if neither a valid callback public key nor a non-empty
client secret is configured, every callback is rejected.

```go
err := security.VerifyCallbackSignature(req, body, signature)
```

### Idempotency

All callbacks are logged to prevent duplicate processing:

```go
processed, _ := repo.IsCallbackProcessed(ctx, tenantID, callbackID)
if processed {
    return nil // Already processed
}
```

### Tenant Isolation

All data is scoped by `tenant_id` with RLS policies:

```sql
CREATE POLICY abha_tenant_isolation ON abdm_abha_records
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
```

## Retry Logic

Exponential backoff for ABDM API calls:
- Max retries: 3
- Backoff: 1s, 2s, 4s
- Timeout: 30s per request

Certain status codes (400, 401, 403) are not retried.

## Database Schema

### abdm_abha_records

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant isolation |
| patient_id | UUID | Internal patient reference |
| abha_number | VARCHAR(32) | ABHA number |
| abha_address | VARCHAR(64) | ABHA address (e.g., user@sbx) |
| status | VARCHAR(20) | LINKED, UNLINKED, PENDING |
| linked_at | TIMESTAMP | When linked |
| kyc_status | VARCHAR(20) | VERIFIED, PENDING, REJECTED |
| profile_data | JSONB | ABHA profile data |

### abdm_consent_artifacts

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant isolation |
| patient_id | UUID | Internal patient reference |
| consent_id | VARCHAR(64) | ABDM consent ID |
| request_id | VARCHAR(64) | Our tracking ID |
| status | VARCHAR(20) | REQUESTED, GRANTED, DENIED, REVOKED, EXPIRED |
| purpose | JSONB | Consent purpose |
| hi_types | JSONB | Health info types |
| from_date | TIMESTAMP | Consent validity start |
| to_date | TIMESTAMP | Consent validity end |
| data_erase_at | TIMESTAMP | Data deletion deadline |
| abdm_response | JSONB | Raw ABDM response |

### abdm_callback_logs

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| tenant_id | UUID | Tenant isolation |
| callback_id | VARCHAR(64) | ABDM request ID |
| callback_type | VARCHAR(32) | Type of callback |
| payload | JSONB | Full callback payload |
| processed_at | TIMESTAMP | Processing timestamp |
| signature | TEXT | Callback signature |

## Testing

### Run Tests

```bash
# Run all tests
go test ./abdm/...

# Run with coverage
go test -cover ./abdm/...

# Run benchmarks
go test -bench=. ./abdm/...
```

### Test Coverage

- Type validation
- Security (signing/verification)
- Repository operations
- Tenant isolation
- Retry logic
- Idempotency

## Usage Examples

### Link ABHA to Patient

```go
resp, err := service.LinkABHA(ctx, &abdm.LinkABHARequest{
    PatientID:  patientID,
    ABHANumber: "1234-5678-9012",
})
```

### Request Consent

```go
resp, err := service.RequestConsent(ctx, &abdm.ConsentRequest{
    PatientID: patientABHAAddress,
    Purpose: abdm.ConsentPurpose{
        Code: "CAREMGMT",
        Text: "Care Management",
    },
    HiTypes: []abdm.ConsentHiType{
        abdm.HiTypePrescription,
        abdm.HiTypeDiagnostic,
    },
    AccessMode:  abdm.AccessModeView,
    FromDate:    time.Now(),
    ToDate:      time.Now().Add(30 * 24 * time.Hour),
    DataEraseAt: time.Now().Add(90 * 24 * time.Hour),
    Frequency: abdm.ConsentFrequency{
        Unit:  "DAY",
        Value: 1,
    },
})
```

### Handle Callback

```go
func (s *Service) HandleHIPConsent(ctx context.Context, req *http.Request) error {
    body, _ := io.ReadAll(req.Body)
    
    // Verify signature
    if err := s.security.VerifyRequestAuthenticity(req, body); err != nil {
        return err
    }
    
    // Check idempotency
    var consentReq abdm.HIPConsentRequest
    json.Unmarshal(body, &consentReq)
    
    processed, _ := s.repo.IsCallbackProcessed(ctx, tenantID, consentReq.RequestID)
    if processed {
        return nil // Already processed
    }
    
    // Process callback...
}
```

## Compliance

### DPDP (Digital Personal Data Protection)

- Consent artifacts are immutable
- Data retention limits enforced (`data_erase_at`)
- Audit logs for all consent operations
- PHI/PII masked in logs

### ABDM Compliance

- HMAC/ECDSA signature verification
- Idempotency for all callbacks
- Proper consent status tracking
- FHIR R4 data format support

## Migration

Apply migrations:

```bash
# Using Encore
encore db migrate abdm

# Or using psql
psql -d your_db -f migrations/001_abdm_tables.up.sql
```

Rollback:

```bash
psql -d your_db -f migrations/001_abdm_tables.down.sql
```

## Monitoring

Key metrics to monitor:

- ABDM API latency and error rates
- Callback processing success rate
- Consent grant/deny ratio
- ABHA linking success rate

Log entries include:
- Request/response correlation IDs
- Sanitized patient identifiers
- Consent operation outcomes
- Security events

## Troubleshooting

### Common Issues

**Signature verification failures**
- Check `ABDM_CALLBACK_KEY` is correctly configured
- Verify callback URL is accessible from ABDM gateway

**Consent not found**
- Verify patient has linked ABHA
- Check consent ID format matches ABDM format

**Rate limiting**
- Reduce request frequency
- Implement client-side rate limiting

## References

- [ABDM Sandbox Documentation](https://sandbox.abdm.gov.in/)
- [FHIR R4 Specification](https://hl7.org/fhir/R4/)
- [DPDP Act 2023](https://www.meity.gov.in/data-protection-framework)
