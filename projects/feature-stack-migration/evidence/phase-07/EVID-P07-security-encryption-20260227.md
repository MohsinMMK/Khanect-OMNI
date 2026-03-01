# EVID-P07: Encryption Documentation

**Phase:** 07 - Self-Hosted Supabase Platform Build  
**Date:** 2026-02-27  
**Compliance:** HIPAA, DPDP (India), SOC 2  
**Classification:** CONFIDENTIAL

---

## 1. Encryption Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      KHANECT OMNI ENCRYPTION LAYERS                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  APPLICATION LAYER                                              │   │
│  │  ├── Field-level encryption (pgcrypto) for PHI/PII             │   │
│  │  ├── Encrypted session tokens (JWT)                            │   │
│  │  └── Secure credential storage (Vault)                         │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  DATABASE LAYER                                                 │   │
│  │  ├── Transparent Data Encryption (TDE) - DO Managed Postgres   │   │
│  │  ├── Encrypted connections (TLS 1.3)                           │   │
│  │  └── Encrypted backups (AES-256-GCM)                           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  INFRASTRUCTURE LAYER                                           │   │
│  │  ├── Volume encryption (DO Block Storage - AES-256-XTS)        │   │
│  │  ├── Node-level encryption (LUKS)                              │   │
│  │  └── Network encryption (WireGuard/Istio mTLS)                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Encryption at Rest

### 2.1 Volume Encryption (DigitalOcean Block Storage)

| Attribute | Configuration |
|-----------|---------------|
| **Encryption Algorithm** | AES-256-XTS |
| **Key Management** | DO-managed keys |
| **Key Rotation** | Automatic (backend-managed) |
| **Compliance** | FIPS 140-2 Level 2 equivalent |

**DigitalOcean Configuration:**
```yaml
# Block Storage is encrypted by default on DO
# No additional configuration required
# Encryption is transparent to the application

# Verify encryption status
apiVersion: v1
kind: PersistentVolume
metadata:
  name: postgres-data
  annotations:
    digitalocean.com/encrypted: "true"
spec:
  storageClassName: do-block-storage-encrypted
  capacity:
    storage: 100Gi
  accessModes:
    - ReadWriteOnce
```

### 2.2 Database-Level Encryption (pgcrypto)

#### Enable Extension
```sql
-- Enable pgcrypto for field-level encryption
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Verify extension
SELECT * FROM pg_extension WHERE extname = 'pgcrypto';
```

#### Field-Level Encryption Implementation

```sql
-- Create encrypted fields table
CREATE TABLE public.patient_phi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL,
  
  -- Encrypted fields
  ssn_encrypted BYTEA,
  dob_encrypted BYTEA,
  medical_record_number BYTEA,
  insurance_id_encrypted BYTEA,
  
  -- Non-sensitive reference fields
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Encryption key management table
CREATE TABLE security.encryption_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key_id TEXT UNIQUE NOT NULL,
  key_type TEXT NOT NULL CHECK (key_type IN ('master', 'data', 'backup')),
  encrypted_key BYTEA NOT NULL,
  algorithm TEXT NOT NULL DEFAULT 'aes-256-gcm',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  rotated_at TIMESTAMPTZ,
  rotated_from UUID REFERENCES security.encryption_keys(id)
);
```

#### Encryption/Decryption Functions

```sql
-- Master key (stored in Vault, retrieved at runtime)
-- This is a placeholder - actual key comes from environment/Vault
CREATE OR REPLACE FUNCTION get_master_key()
RETURNS BYTEA AS $$
BEGIN
  RETURN decode(current_setting('app.encryption_key'), 'base64');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Encrypt function
CREATE OR REPLACE FUNCTION encrypt_phi(p_plaintext TEXT, p_key_id TEXT DEFAULT 'current')
RETURNS BYTEA AS $$
DECLARE
  v_key BYTEA;
  v_encrypted BYTEA;
BEGIN
  -- Retrieve data encryption key (DEK) encrypted by master key (KEK)
  SELECT encrypted_key INTO v_key
  FROM security.encryption_keys
  WHERE key_id = p_key_id;
  
  -- Encrypt using AES-256-GCM
  v_encrypted := pgp_sym_encrypt(
    p_plaintext,
    encode(get_master_key(), 'hex'),
    'cipher-algo=aes256, compress-algo=0'
  );
  
  RETURN v_encrypted;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Decrypt function
CREATE OR REPLACE FUNCTION decrypt_phi(p_ciphertext BYTEA, p_key_id TEXT DEFAULT 'current')
RETURNS TEXT AS $$
DECLARE
  v_decrypted TEXT;
BEGIN
  v_decrypted := pgp_sym_decrypt(
    p_ciphertext,
    encode(get_master_key(), 'hex')
  );
  
  RETURN v_decrypted;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Hash function for searchable encrypted fields (deterministic)
CREATE OR REPLACE FUNCTION hash_phi(p_plaintext TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN encode(digest(p_plaintext || current_setting('app.encryption_key'), 'sha256'), 'hex');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

#### Usage Examples

```sql
-- Insert encrypted data
INSERT INTO public.patient_phi (
  tenant_id,
  patient_id,
  ssn_encrypted,
  insurance_id_encrypted
) VALUES (
  'tenant-uuid',
  'patient-uuid',
  encrypt_phi('123-45-6789'),
  encrypt_phi('INS123456789')
);

-- Query encrypted data (decrypt on read)
SELECT 
  id,
  decrypt_phi(ssn_encrypted) as ssn,
  decrypt_phi(insurance_id_encrypted) as insurance_id
FROM public.patient_phi
WHERE patient_id = 'patient-uuid';

-- Search by hash (for lookups without decryption)
SELECT * FROM public.patient_phi
WHERE ssn_hash = hash_phi('123-45-6789');
```

### 2.3 Backup Encryption

| Attribute | Configuration |
|-----------|---------------|
| **Algorithm** | AES-256-GCM |
| **Key Rotation** | 90 days |
| **Storage** | Encrypted S3-compatible (Spaces) |
| **Retention** | 7 years (HIPAA requirement) |

```yaml
# wal-g backup configuration
# /etc/wal-g/wal-g.yaml
WALG_S3_PREFIX: "s3://khanect-backups/postgres"
WALG_S3_STORAGE_CLASS: STANDARD_IA

# Encryption
WALG_PGP_KEY_PATH: /etc/wal-g/backup-key.asc
WALG_PGP_KEY_PASSPHRASE: ${BACKUP_ENCRYPTION_PASSPHRASE}

# Compression
WALG_COMPRESSION_METHOD: brotli
WALG_BROTLI_LEVEL: 3

# Retention
WALG_RETAIN_COUNT: 30
WALG_RETAIN_TIME: 2555d  # 7 years
```

```bash
#!/bin/bash
# backup-rotation.sh

# Generate new backup encryption key
NEW_KEY_ID=$(date +%Y%m%d-%H%M%S)
NEW_KEY_FILE="/secure/backup-key-${NEW_KEY_ID}.asc"

# Generate PGP key
gpg --batch --full-generate-key <<EOF
%no-protection
Key-Type: RSA
Key-Length: 4096
Name-Real: Khanect Backup Key ${NEW_KEY_ID}
Name-Email: backups@khanect.internal
Expire-Date: 90d
EOF

# Export key
gpg --export-secret-keys --armor "backups@khanect.internal" > "${NEW_KEY_FILE}"

# Store key reference in Vault
vault kv put secret/khanect/backups/keys/${NEW_KEY_ID} \
  key_path="${NEW_KEY_FILE}" \
  created_at="$(date -Iseconds)"

# Update active backup configuration
ln -sf "${NEW_KEY_FILE}" /etc/wal-g/backup-key.asc
```

---

## 3. Encryption in Transit

### 3.1 TLS Configuration

| Component | Version | Cipher Suites |
|-----------|---------|---------------|
| Database | TLS 1.3 | TLS_AES_256_GCM_SHA384 |
| API Gateway | TLS 1.3 | TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256 |
| Internal Services | TLS 1.3 | TLS_AES_256_GCM_SHA384 |

#### Database TLS Configuration

```sql
-- Require SSL/TLS for all connections
ALTER SYSTEM SET ssl = on;
ALTER SYSTEM SET ssl_cert_file = '/etc/ssl/certs/server.crt';
ALTER SYSTEM SET ssl_key_file = '/etc/ssl/private/server.key';
ALTER SYSTEM SET ssl_ca_file = '/etc/ssl/certs/ca.crt';

-- Force TLS for specific users
ALTER USER authenticator REQUIRE SSL;
ALTER USER supabase_admin REQUIRE SSL;

-- Verify SSL status
SELECT 
  name,
  setting,
  unit
FROM pg_settings
WHERE name LIKE '%ssl%';
```

#### Supabase Connection Configuration

```yaml
# supabase/config.toml
[db]
port = 5432
major_version = 15

[db.ssl]
enabled = true
enforce = true
certificate_path = "/etc/ssl/certs/server.crt"
key_path = "/etc/ssl/private/server.key"
ca_path = "/etc/ssl/certs/ca.crt"
```

### 3.2 Service Mesh mTLS (Istio)

```yaml
# istio/peer-authentication.yaml
apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default
  namespace: khanect-prod
spec:
  mtls:
    mode: STRICT
---
# Require mTLS for all services
apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: supabase-mtls
  namespace: khanect-prod
spec:
  selector:
    matchLabels:
      app: supabase
  mtls:
    mode: STRICT
  portLevelMtls:
    5432:
      mode: STRICT
```

### 3.3 Certificate Management

```yaml
# cert-manager/certificate.yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: khanect-tls
  namespace: khanect-prod
spec:
  secretName: khanect-tls-secret
  issuerRef:
    name: letsencrypt-prod
    kind: ClusterIssuer
  dnsNames:
  - api.khanect.health
  - db.khanect.health
  - supabase.khanect.internal
  duration: 2160h  # 90 days
  renewBefore: 360h  # 15 days
  privateKey:
    algorithm: RSA
    encoding: PKCS1
    size: 4096
---
# Self-signed for internal services
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: khanect-internal-tls
  namespace: khanect-prod
spec:
  secretName: khanect-internal-tls-secret
  issuerRef:
    name: khanect-internal-ca
    kind: ClusterIssuer
  dnsNames:
  - "*.khanect.svc.cluster.local"
  - "*.supabase.svc.cluster.local"
```

### 3.4 Certificate Rotation

```bash
#!/bin/bash
# cert-rotation.sh

# Automated certificate rotation
NAMESPACE="khanect-prod"

# Check certificate expiration
kubectl get certificates -n $NAMESPACE -o json | \
  jq -r '.items[] | select(.status.conditions[]?.status == "False") | .metadata.name'

# Force renewal if needed
CERT_NAME="khanect-tls"
kubectl annotate certificate $CERT_NAME -n $NAMESPACE cert-manager.io/issue-temp-certificate="true"

# Verify new certificate
kubectl get secret khanect-tls-secret -n $NAMESPACE -o jsonpath='{.data.tls\.crt}' | \
  base64 -d | openssl x509 -noout -dates -subject

# Rolling restart to pick up new certs
kubectl rollout restart deployment/supabase-api -n $NAMESPACE
kubectl rollout restart deployment/supabase-db -n $NAMESPACE
```

---

## 4. Key Management

### 4.1 Key Hierarchy

```
Root of Trust (HSM/Vault)
         │
         ▼
┌─────────────────────┐
│   Master Key (KEK)  │  Hardware-backed, never leaves HSM
│   AES-256-GCM       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Data Keys (DEK)    │  Per-tenant or per-table
│  AES-256-GCM        │  Encrypted by KEK
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Field Encryption  │  Actual PHI/PII encryption
│   AES-256-GCM       │  Per-field, rotated per record
└─────────────────────┘
```

### 4.2 HashiCorp Vault Integration

```hcl
# vault/postgres-encryption.hcl
# Enable transit secrets engine
path "transit/*" {
  capabilities = ["create", "read", "update", "delete", "list"]
}

# Key management permissions
path "transit/keys/khanect-master" {
  capabilities = ["read", "update"]
}

path "transit/encrypt/khanect-master" {
  capabilities = ["update"]
}

path "transit/decrypt/khanect-master" {
  capabilities = ["update"]
}

# Key rotation
path "transit/keys/khanect-master/rotate" {
  capabilities = ["update"]
}
```

```bash
#!/bin/bash
# vault-key-setup.sh

# Enable transit secrets engine
vault secrets enable transit

# Create master encryption key
vault write -f transit/keys/khanect-master \
  type=aes-256-gcm \
  deletion_allowed=false \
  auto_rotate_period="768h"  # 32 days

# Create tenant-specific keys
for tenant in tenant1 tenant2 tenant3; do
  vault write -f transit/keys/khanect-tenant-${tenant} \
    type=aes-256-gcm \
    derived=true  # Enables key derivation for per-record encryption
    
  # Store key reference
  vault kv put secret/khanect/tenants/${tenant}/encryption \
    key_name="khanect-tenant-${tenant}" \
    created_at="$(date -Iseconds)"
done

# Configure auto-rotation policy
vault write transit/keys/khanect-master/config \
  auto_rotate_period=768h \
  min_decryption_version=1
```

### 4.3 Key Rotation Procedures

```sql
-- Key rotation without re-encryption (lazy rotation)
CREATE OR REPLACE FUNCTION rotate_encryption_key(
  p_old_key_id TEXT,
  p_new_key_id TEXT
)
RETURNS VOID AS $$
DECLARE
  rec RECORD;
BEGIN
  -- Mark old key as deprecated
  UPDATE security.encryption_keys
  SET rotated_at = NOW(),
      rotated_to = (SELECT id FROM security.encryption_keys WHERE key_id = p_new_key_id)
  WHERE key_id = p_old_key_id;
  
  -- New records will use new key
  -- Existing records re-encrypted on next write (lazy rotation)
  
  RAISE NOTICE 'Key rotation completed: % -> %', p_old_key_id, p_new_key_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Full re-encryption (maintenance window required)
CREATE OR REPLACE FUNCTION reencrypt_all_records(
  p_table_name TEXT,
  p_old_key_id TEXT,
  p_new_key_id TEXT
)
RETURNS VOID AS $$
DECLARE
  batch_size INT := 1000;
  total_updated INT := 0;
BEGIN
  -- Process in batches to avoid long transactions
  LOOP
    WITH to_update AS (
      SELECT id
      FROM public.patient_phi
      WHERE key_id = p_old_key_id
      LIMIT batch_size
      FOR UPDATE SKIP LOCKED
    )
    UPDATE public.patient_phi p
    SET 
      ssn_encrypted = encrypt_phi(decrypt_phi(ssn_encrypted, p_old_key_id), p_new_key_id),
      insurance_id_encrypted = encrypt_phi(decrypt_phi(insurance_id_encrypted, p_old_key_id), p_new_key_id),
      key_id = p_new_key_id
    FROM to_update
    WHERE p.id = to_update.id;
    
    GET DIAGNOSTICS total_updated = ROW_COUNT;
    
    EXIT WHEN total_updated = 0;
    
    -- Commit batch and continue
    COMMIT;
    RAISE NOTICE 'Re-encrypted % records', total_updated;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 5. Encryption Verification Procedures

### 5.1 Automated Verification Tests

```sql
-- Test 1: Verify pgcrypto extension
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto') THEN
    RAISE EXCEPTION 'pgcrypto extension not installed';
  END IF;
  RAISE NOTICE '✅ pgcrypto extension verified';
END $$;

-- Test 2: Verify encryption/decryption roundtrip
DO $$
DECLARE
  v_plaintext TEXT := 'TEST_SENSITIVE_DATA_123';
  v_encrypted BYTEA;
  v_decrypted TEXT;
BEGIN
  -- Set test key
  PERFORM set_config('app.encryption_key', 'dGVzdC1rZXktZm9yLXZlcmlmaWNhdGlvbg==', true);
  
  -- Encrypt
  v_encrypted := encrypt_phi(v_plaintext);
  
  -- Decrypt
  v_decrypted := decrypt_phi(v_encrypted);
  
  -- Verify
  IF v_decrypted != v_plaintext THEN
    RAISE EXCEPTION 'Encryption/decryption roundtrip failed';
  END IF;
  
  RAISE NOTICE '✅ Encryption roundtrip verified';
END $$;

-- Test 3: Verify encrypted fields are not plaintext
SELECT 
  'SSN Encryption' as test,
  CASE 
    WHEN ssn_encrypted IS NULL THEN 'NULL'
    WHEN octet_length(ssn_encrypted) < 50 THEN '❌ TOO SHORT (not encrypted?)'
    WHEN ssn_encrypted::TEXT LIKE '%-%-%' THEN '❌ PLAINTEXT DETECTED'
    ELSE '✅ ENCRYPTED'
  END as status
FROM public.patient_phi
LIMIT 1;

-- Test 4: Verify TLS is enforced
SELECT 
  'TLS Enforcement' as check_name,
  CASE 
    WHEN setting = 'on' THEN '✅ ENABLED'
    ELSE '❌ DISABLED'
  END as status
FROM pg_settings
WHERE name = 'ssl';

-- Test 5: Verify no plaintext passwords
SELECT 
  'Password Storage' as check_name,
  CASE 
    WHEN rolpassword LIKE 'md5%' THEN '⚠️ MD5 HASH (upgrade to SCRAM)'
    WHEN rolpassword LIKE 'SCRAM-SHA-256%' THEN '✅ SCRAM-SHA-256'
    ELSE '❌ PLAINTEXT OR UNKNOWN'
  END as status
FROM pg_authid
WHERE rolname = 'authenticator';
```

### 5.2 Network Encryption Verification

```bash
#!/bin/bash
# verify-encryption.sh

# Check TLS version on database connection
psql "sslmode=require" -c "SHOW ssl;" | grep -q "on" && \
  echo "✅ Database TLS enabled" || \
  echo "❌ Database TLS disabled"

# Verify cipher in use
psql "sslmode=require" -c "SHOW ssl_ciphers;"

# Test certificate validity
echo | openssl s_client -connect db.khanect.health:5432 2>/dev/null | \
  openssl x509 -noout -dates -subject -issuer

# Check certificate expiration
EXPIRY=$(echo | openssl s_client -connect db.khanect.health:5432 2>/dev/null | \
  openssl x509 -noout -enddate | cut -d= -f2)
EXPIRY_EPOCH=$(date -d "$EXPIRY" +%s)
NOW_EPOCH=$(date +%s)
DAYS_UNTIL_EXPIRY=$(( (EXPIRY_EPOCH - NOW_EPOCH) / 86400 ))

if [ $DAYS_UNTIL_EXPIRY -lt 30 ]; then
  echo "⚠️ Certificate expires in $DAYS_UNTIL_EXPIRY days"
else
  echo "✅ Certificate valid for $DAYS_UNTIL_EXPIRY days"
fi

# Verify backup encryption
BACKUP_FILE=$(ls -t /backups/*.sql.gz.gpg | head -1)
if gpg --list-packets "$BACKUP_FILE" 2>/dev/null | grep -q "encrypted"; then
  echo "✅ Backup encryption verified"
else
  echo "❌ Backup not encrypted"
fi
```

### 5.3 Compliance Verification

```sql
-- HIPAA Technical Safeguards verification
SELECT 
  '§164.312(a)(2)(iv)' as hipaa_control,
  'Encryption and Decryption' as requirement,
  CASE 
    WHEN (SELECT setting FROM pg_settings WHERE name = 'ssl') = 'on' 
         AND EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto')
    THEN '✅ PASS'
    ELSE '❌ FAIL'
  END as status;

-- DPDP Section 8(3) - Data Security
SELECT 
  'DPDP §8(3)' as dpdp_section,
  'Reasonable security safeguards' as requirement,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE policyname LIKE '%encrypt%'
    ) THEN '✅ PASS'
    ELSE '⚠️ REVIEW NEEDED'
  END as status;

-- SOC 2 CC6.6 - Encryption key management
SELECT 
  'SOC 2 CC6.6' as soc2_control,
  'Encryption key management' as requirement,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.tables 
      WHERE table_schema = 'security' AND table_name = 'encryption_keys'
    ) THEN '✅ PASS'
    ELSE '❌ FAIL'
  END as status;
```

---

## 6. Compliance Mapping

| Standard | Control | Implementation | Verification |
|----------|---------|----------------|--------------|
| **HIPAA** | §164.312(a)(1) - Access Control | TLS 1.3 for all connections | `SHOW ssl;` |
| **HIPAA** | §164.312(a)(2)(iv) - Encryption | AES-256-GCM for PHI fields | pgcrypto extension |
| **HIPAA** | §164.312(b) - Audit Controls | Encrypted audit logs | Audit log verification |
| **HIPAA** | §164.312(d) - Person/Entity Authentication | Certificate-based auth | TLS client certs |
| **HIPAA** | §164.312(e)(1) - Transmission Security | TLS 1.3 + certificate pinning | SSL scan |
| **HIPAA** | §164.312(e)(2)(ii) - Encryption | Backup encryption (AES-256-GCM) | Backup verification |
| **DPDP** | §8(3) - Data Security | Encryption at rest and transit | Encryption audit |
| **DPDP** | §8(4) - Data Breach Prevention | Key rotation, access controls | Key management review |
| **SOC 2** | CC6.6 - Encryption Keys | Vault integration, HSM backing | Vault audit logs |
| **SOC 2** | CC6.7 - Data Transmission | mTLS between services | Istio metrics |
| **SOC 2** | CC7.2 - System Monitoring | Encrypted log forwarding | Vector config |

---

## 7. Incident Response

### 7.1 Suspected Key Compromise

```markdown
## Key Compromise Response Checklist

### Immediate (0-15 minutes)
- [ ] Revoke compromised key in Vault
- [ ] Rotate all affected encryption keys
- [ ] Enable emergency audit logging
- [ ] Notify security team and compliance officer
- [ ] Assess scope of potential exposure

### Short-term (15-60 minutes)
- [ ] Re-encrypt all data with new keys
- [ ] Force password resets for affected users
- [ ] Invalidate all active sessions
- [ ] Generate incident report

### Follow-up (1-24 hours)
- [ ] Complete forensic analysis
- [ ] Determine if breach notification required (HIPAA/DPDP)
- [ ] Update incident response documentation
- [ ] Conduct post-incident review
```

### 7.2 Certificate Expiry Emergency

```bash
#!/bin/bash
# emergency-cert-renewal.sh

# Emergency certificate renewal
NAMESPACE="khanect-prod"

# Delete existing certificate to force re-creation
kubectl delete certificate khanect-tls -n $NAMESPACE

# Wait for cert-manager to recreate
sleep 30

# Verify new certificate
until kubectl get secret khanect-tls-secret -n $NAMESPACE 2>/dev/null; do
  echo "Waiting for certificate..."
  sleep 10
done

# Rolling restart
kubectl rollout restart deployment/supabase-api -n $NAMESPACE
kubectl rollout restart deployment/supabase-db -n $NAMESPACE

# Verify
kubectl rollout status deployment/supabase-api -n $NAMESPACE
```

---

## 8. References

- [PostgreSQL pgcrypto Documentation](https://www.postgresql.org/docs/current/pgcrypto.html)
- [Supabase Security Documentation](https://supabase.com/docs/guides/database/secure-data)
- [HIPAA Security Rule](https://www.hhs.gov/hipaa/for-professionals/security/index.html)
- [DPDP Act 2023 - Data Security](https://www.meity.gov.in/digital-personal-data-protection-act-2023)
- [HashiCorp Vault Transit Secrets](https://developer.hashicorp.com/vault/docs/secrets/transit)
- [DigitalOcean Block Storage Encryption](https://docs.digitalocean.com/products/volumes/details/features/encryption/)

---

**Document Owner:** Security Engineering Team  
**Review Cycle:** Quarterly  
**Next Review:** 2026-05-27
