# Secret Rotation Policies
# Khanect Omni Health - Phase 10 Security Hardening
# Date: 2026-02-27
# Version: 1.0.0

## Executive Summary

This document defines mandatory secret rotation policies for the Khanect Omni Health platform to ensure compliance with HIPAA, DPDP Act 2023, and security best practices. All secrets must be rotated according to their classification and risk profile.

## Rotation Schedule Matrix

| Secret Type | Rotation Period | Grace Period | Auto-Rotation | Notification |
|-------------|-----------------|--------------|---------------|--------------|
| **Database Credentials** | 90 days | 7 days | ✅ Yes | 30, 14, 7, 1 day |
| **API Keys (External)** | 180 days | 14 days | ⚠️ Semi-auto | 30, 14, 7 days |
| **TLS Certificates** | 365 days | 30 days | ✅ Yes | 60, 30, 14, 7 days |
| **Service Account Tokens** | 90 days | 7 days | ✅ Yes | 30, 14, 7 days |
| **Encryption Keys** | 365 days | 30 days | ❌ Manual | 90, 60, 30 days |
| **JWT Signing Keys** | 180 days | 14 days | ✅ Yes | 30, 14 days |
| **Vault Root Token** | 365 days | N/A | ❌ Manual | 90, 60, 30 days |
| **Backup Encryption Keys** | 365 days | 30 days | ❌ Manual | 90, 60, 30 days |

## Detailed Rotation Policies

### 1. Database Credentials (90 Days)

#### Scope
- Supabase service role keys
- PostgreSQL connection strings
- Redis connection credentials
- Read replicas credentials

#### Rotation Process
```bash
# 1. Generate new credentials in Vault
vault write database/rotate-role/app-role

# 2. Verify new credentials work
psql "$(vault read -field=connection_string database/creds/app-role)" -c "SELECT 1"

# 3. Update ExternalSecret (automatic via refreshInterval)
kubectl patch externalsecret db-dynamic-credentials --type=merge -p '{"spec":{"refreshInterval":"1m"}}'

# 4. Trigger rolling restart for apps
kubectl rollout restart deployment/khanect-web

# 5. Revoke old credentials after grace period
vault lease revoke -force database/creds/app-role/<old-lease-id>

# 6. Audit log entry
echo "Database credentials rotated: $(date -Iseconds)" >> /var/log/vault/rotation.log
```

#### Rollback Plan
- Keep previous credentials valid for 7-day grace period
- Vault dynamic secrets automatically handle lease revocation
- Database user retention policy: 14 days before hard delete

### 2. API Keys - External Services (180 Days)

#### Scope
- Sentry DSN
- Resend API key
- WhatsApp Business API token
- Third-party integrations (ABDM, payment gateways)

#### Rotation Process
```bash
# 1. Generate new key in provider dashboard
# 2. Store new key in Vault
vault kv put secret/integrations/production \
  sentry_dsn="${NEW_SENTRY_DSN}" \
  resend_api_key="${NEW_RESEND_KEY}" \
  whatsapp_token="${NEW_WHATSAPP_TOKEN}"

# 3. Update ExternalSecret to trigger sync
kubectl annotate externalsecret api-keys \
  force-sync="$(date +%s)"

# 4. Verify application health
kubectl rollout status deployment/khanect-web

# 5. Update monitoring checks
curl -f "${NEW_SENTRY_DSN}"

# 6. Revoke old keys at provider (after grace period)
# Manual step: Log into provider dashboards
```

#### Provider-Specific Notes
| Provider | Rotation API | Notes |
|----------|--------------|-------|
| Sentry | ✅ REST API | Can create/rotate via API |
| Resend | ✅ REST API | Supports API key rotation |
| WhatsApp | ❌ Dashboard only | Manual rotation required |
| ABDM | ❌ Portal only | Requires re-registration |

### 3. TLS Certificates (365 Days)

#### Scope
- Ingress certificates
- Service-to-service mTLS
- Vault TLS certificates
- Database TLS certificates

#### Rotation Process
```bash
# 1. Check certificate expiry
cert-manager check api --name khanect-tls

# 2. Trigger early renewal (if needed)
kubectl cert-manager renew khanect-tls

# 3. Verify certificate chain
openssl s_client -connect khanect.health:443 -servername khanect.health </dev/null

# 4. Monitor rollout
kubectl get certificate -w

# 5. Verify no connection errors
kubectl logs -l app=khanect-web | grep -i "tls\|certificate"
```

#### Auto-Rotation Configuration
```yaml
# cert-manager Certificate resource
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: khanect-tls
spec:
  secretName: khanect-tls
  issuerRef:
    name: letsencrypt-prod
    kind: ClusterIssuer
  dnsNames:
    - khanect.health
    - api.khanect.health
  # Renew 30 days before expiry
  renewBefore: 720h  # 30 days
  privateKey:
    rotationPolicy: Always
    algorithm: RSA
    size: 4096
```

### 4. Service Account Tokens (90 Days)

#### Scope
- Kubernetes service account tokens
- Vault service account tokens
- External service account tokens

#### Rotation Process
```bash
# 1. Kubernetes automatically rotates bound tokens
# Verify rotation: Check token expiry
kubectl get secret <sa-token> -o jsonpath='{.data.token}' | base64 -d | jwt decode -

# 2. For Vault Kubernetes auth
vault write auth/kubernetes/config \
  token_reviewer_jwt="@/var/run/secrets/kubernetes.io/serviceaccount/token" \
  kubernetes_host="https://$KUBERNETES_PORT_443_TCP_ADDR:443" \
  kubernetes_ca_cert=@/var/run/secrets/kubernetes.io/serviceaccount/ca.crt

# 3. Verify service accounts can still authenticate
vault write auth/kubernetes/login role=external-secrets \
  jwt="$(cat /var/run/secrets/kubernetes.io/serviceaccount/token)"
```

### 5. Encryption Keys (365 Days)

#### Scope
- Database encryption keys (TDE)
- Application-level encryption keys
- Backup encryption keys
- S3 object encryption keys

#### Rotation Process
```bash
# 1. Generate new key version in Vault Transit
vault write -f transit/keys/app-encryption/rotate

# 2. Re-encrypt data with new key (background job)
vault write transit/rewrap/app-encryption \
  ciphertext="<old-ciphertext>"

# 3. Update applications to use new key version
# Application config: use 'latest' or specific version

# 4. Mark old version for deletion (after re-encryption)
vault write transit/keys/app-encryption/config \
  deletion_allowed=true
vault delete transit/keys/app-encryption/versions/1
```

#### Key Version Retention
- Minimum 2 key versions must exist at all times
- Allow 30-day grace period before deleting old versions
- Audit all decryption operations during transition

### 6. JWT Signing Keys (180 Days)

#### Scope
- Supabase JWT secrets
- Application JWT signing keys
- Service-to-service JWT keys

#### Rotation Process
```bash
# 1. Generate new signing key
vault write -f transit/keys/jwt-signing/rotate

# 2. Update JWKS endpoint to include both keys
# Applications should accept tokens signed with either key

# 3. Gradually shift new token issuance to new key
# (Handled by Supabase/application config)

# 4. After grace period, remove old key from JWKS
# Tokens signed with old key will be rejected
```

### 7. Vault Root Token (365 Days)

#### Scope
- Initial Vault root token
- Emergency recovery token

#### Rotation Process
```bash
# 1. Generate new root token (requires unseal keys)
vault operator generate-root -init
# (Requires threshold of unseal keys)

# 2. Update secure storage with new root token
# Store in: 1Password / AWS Secrets Manager / Physical vault

# 3. Revoke old root token
vault token revoke <old-root-token>

# 4. Audit root token usage
vault audit-hash sha256 token=<old-root-token>
```

#### Security Notes
- Root token should NEVER be used for regular operations
- Store in offline, encrypted backup
- Use child tokens with limited policies for admin tasks

### 8. Backup Encryption Keys (365 Days)

#### Scope
- Database backup encryption
- File backup encryption
- Disaster recovery keys

#### Rotation Process
```bash
# 1. Generate new backup key
vault write -f transit/keys/backup-encryption/rotate

# 2. Re-encrypt recent backups (last 30 days)
# Script: scripts/rotate-backup-keys.sh

# 3. Update backup jobs to use new key
kubectl apply -f cronjob/backup-with-new-key.yaml

# 4. Archive old backup keys (don't delete - may need for old backups)
vault write transit/keys/backup-encryption/config \
  exportable=false
```

## Rotation Automation

### Vault Policies for Rotation
```hcl
# rotation-policy.hcl
path "database/rotate-role/*" {
  capabilities = ["update"]
}

path "secret/data/*" {
  capabilities = ["create", "update", "read"]
}

path "transit/keys/+/rotate" {
  capabilities = ["update"]
}

path "transit/keys/+/config" {
  capabilities = ["update", "read"]
}

path "sys/leases/revoke/*" {
  capabilities = ["update"]
}
```

### Kubernetes CronJob for Automated Rotation
```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: secret-rotation-controller
  namespace: vault
spec:
  schedule: "0 2 * * *"  # Daily at 2 AM
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      template:
        spec:
          serviceAccountName: secret-rotator
          containers:
            - name: rotator
              image: vault:1.15.0
              command:
                - /bin/sh
                - -c
                - |
                  # Check each secret type for rotation needs
                  vault write database/rotate-role/app-role 2>/dev/null || true
                  
                  # Check certificate expiry
                  kubectl get certificates -o json | \
                    jq -r '.items[] | select(.status.conditions[]?.reason=="Renewing") | .metadata.name'
                  
                  # Log rotation activity
                  echo "[$(date -Iseconds)] Rotation check completed"
              env:
                - name: VAULT_ADDR
                  value: "https://vault.vault.svc:8200"
          restartPolicy: OnFailure
```

## Monitoring and Alerting

### Prometheus Alerts
```yaml
# secret-rotation-alerts.yaml
groups:
  - name: secret-rotation
    rules:
      - alert: SecretRotationOverdue
        expr: |
          vault_secret_expiry_days < 7
        for: 1h
        labels:
          severity: critical
        annotations:
          summary: "Secret {{ $labels.secret_name }} rotation overdue"
          
      - alert: CertificateExpiringSoon
        expr: |
          certmanager_certificate_expiration_timestamp_seconds - time() < 14 * 24 * 3600
        for: 1h
        labels:
          severity: warning
        annotations:
          summary: "Certificate {{ $labels.name }} expires in {{ $value | humanizeDuration }}"
          
      - alert: VaultKeyRotationFailed
        expr: |
          increase(vault_audit_log_failure_count[1h]) > 0
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Vault key rotation operation failed"
```

### Notification Channels
- **Slack**: #security-alerts
- **Email**: security@khanect.health
- **PagerDuty**: Critical alerts only
- **Audit Log**: All rotation events

## Compliance Mapping

### HIPAA Requirements
- §164.308(a)(4) - Access control rotation (90 days)
- §164.312(a)(2)(iv) - Encryption key management (365 days)
- §164.312(e)(2)(ii) - Transmission security (TLS 365 days)

### DPDP Act 2023 (India)
- Section 8(4) - Reasonable security safeguards
- Section 12 - Data principal rights (key rotation supports deletion)

### SOC 2 Type II
- CC6.1 - Logical access controls
- CC6.2 - Access removal
- CC6.7 - Encryption key management

## Emergency Procedures

### Compromised Secret Response
```bash
# 1. Immediately revoke/rotate compromised secret
vault lease revoke -force -prefix database/creds/compromised-role

# 2. Force refresh all ExternalSecrets
kubectl annotate externalsecret --all force-rotation="emergency-$(date +%s)"

# 3. Rolling restart of all affected services
kubectl rollout restart deployment -l app=khanect-web

# 4. Audit investigation
vault audit-hash sha256 token=<compromised-token>
# Review logs for unauthorized access

# 5. Incident documentation
echo "[EMERGENCY ROTATION] $(date -Iseconds) - Reason: $REASON" >> /var/log/vault/emergency-rotations.log
```

## Appendix A: Rotation Checklist

### Pre-Rotation
- [ ] Notify stakeholders (24h advance)
- [ ] Verify backup of current secrets
- [ ] Confirm Vault is operational
- [ ] Check application health

### During Rotation
- [ ] Execute rotation script
- [ ] Monitor application logs
- [ ] Verify new secrets are working
- [ ] Update ExternalSecrets

### Post-Rotation
- [ ] Confirm application health
- [ ] Revoke old secrets (after grace period)
- [ ] Update secret inventory
- [ ] Document rotation in audit log
- [ ] Close rotation ticket

## Appendix B: Secret Inventory Template

| Secret Name | Type | Last Rotated | Next Rotation | Owner | Auto-Rotate |
|-------------|------|--------------|---------------|-------|-------------|
| supabase-service-role | Database | 2026-01-15 | 2026-04-15 | Platform | ✅ |
| sentry-dsn | API Key | 2026-01-01 | 2026-07-01 | DevOps | ⚠️ |
| khanect-tls | Certificate | 2026-02-01 | 2027-02-01 | Platform | ✅ |

---

**Document Owner**: Security Engineering Team  
**Review Cycle**: Quarterly  
**Next Review**: 2026-05-27
