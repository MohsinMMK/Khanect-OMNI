# Security Incident Response

## Overview

This document outlines procedures for responding to authentication-related security incidents in the Khanect Omni Health platform.

**Classification**: CONFIDENTIAL  
**Owner**: Security Team  
**Review Cycle**: Quarterly  

---

## Incident Severity Levels

### P1 - Critical

- Active token replay attacks
- Confirmed credential compromise
- Mass token revocation required
- Potential PHI/PII breach

**Response Time**: 15 minutes  
**Team**: Security On-Call + Engineering Lead

### P2 - High

- Elevated failure rates indicating attack
- Suspicious refresh patterns
- Invalid signature spikes

**Response Time**: 1 hour  
**Team**: Security On-Call

### P3 - Medium

- Individual account anomalies
- Clock skew issues affecting multiple users
- Off-hours activity patterns

**Response Time**: 4 hours  
**Team**: Security Team (business hours)

### P4 - Low

- Isolated failed login attempts
- Single token replay (likely client error)

**Response Time**: 24 hours  
**Team**: Security Team (next business day)

---

## Incident Types

### Type 1: Token Replay Attack

#### Detection

```promql
# Alert: TokenReplayDetected
sum(rate(khanect_auth_security_events_total{
  event_type="replay_detected"
}[1m])) > 0
```

#### Symptoms
- Same `jti` (token ID) used multiple times
- Requests from different IPs with same token
- Geographic impossibility (same token, different continents)

#### Immediate Response (First 15 minutes)

1. **Confirm the incident**:
   ```bash
   # Get details from logs
   grep "replay_detected" /var/log/khanect/auth.log | \
     jq -r '.timestamp, .user_hash, .tenant_hash, .correlation_id' | \
     tail -20
   ```

2. **Identify affected users**:
   ```bash
   # Extract unique user hashes from replay events
   grep "replay_detected" /var/log/khanect/auth.log | \
     jq -r '.user_hash' | sort | uniq -c | sort -rn
   ```

3. **Check for active compromise**:
   ```bash
   # Look for successful auths after replay
   # This indicates the token is actively being used
   ```

#### Containment (Next 30 minutes)

1. **Revoke affected tokens**:
   ```sql
   -- Revoke all refresh tokens for affected users
   UPDATE auth.refresh_tokens
   SET revoked_at = NOW(),
       revocation_reason = 'security_incident_replay'
   WHERE user_id IN (SELECT id FROM auth.users 
                     WHERE hashed_id IN ('hash1', 'hash2'));
   ```

2. **Force password resets**:
   ```sql
   -- Mark accounts for password reset
   UPDATE auth.users
   SET require_password_reset = true,
       password_reset_reason = 'suspected_token_theft'
   WHERE hashed_id IN ('hash1', 'hash2');
   ```

3. **Enable enhanced monitoring**:
   ```bash
   # Increase logging verbosity for affected users
   kubectl set env deployment/auth-gateway \
     ENHANCED_MONITORING_USERS="user1,user2"
   ```

#### Investigation (Next 24 hours)

1. **Analyze access logs**:
   ```bash
   # Pull all API calls from affected tokens
   jq 'select(.user_hash == "affected-hash")' \
     /var/log/khanect/access.log > /tmp/incident-analysis.log
   ```

2. **Check for data exfiltration**:
   - Review what endpoints were accessed
   - Check download patterns
   - Audit data export activities

3. **Identify attack vector**:
   - How was token stolen?
   - Malware on client device?
   - Network interception?
   - Application vulnerability?

#### Recovery

1. **Notify affected users**:
   ```
   Subject: Security Notice - Account Security Update
   
   We detected suspicious activity on your account and have taken 
   protective measures. Please reset your password and review your 
   account activity.
   ```

2. **Restore service**:
   - Once containment confirmed
   - Gradual removal of restrictions

3. **Post-incident review**:
   - Document timeline
   - Identify root cause
   - Implement preventive measures

---

### Type 2: Brute Force Attack

#### Detection

```promql
# Alert: HighAuthFailureRate
(
  sum(rate(khanect_auth_attempts_total{outcome="failure"}[5m]))
  /
  sum(rate(khanect_auth_attempts_total[5m]))
) > 0.5
```

#### Symptoms
- High volume of failed auth attempts
- Requests from single or distributed IPs
- Dictionary attack patterns

#### Immediate Response

1. **Enable rate limiting**:
   ```bash
   # Activate emergency rate limits
   kubectl set env deployment/auth-gateway \
     EMERGENCY_RATE_LIMIT="100/min"
   ```

2. **Identify attack sources**:
   ```bash
   # Top attacking IPs
   grep '"event_type":"auth_failure"' /var/log/khanect/auth.log | \
     jq -r '.metadata.source_ip' | sort | uniq -c | sort -rn | head -20
   ```

3. **Block malicious IPs**:
   ```bash
   # Add to blocklist
   echo "1.2.3.4" >> /etc/khanect/ip-blocklist.conf
   systemctl reload nginx
   ```

#### Containment

1. **IP-based blocking**:
   ```nginx
   # nginx.conf
   deny 1.2.3.4;
   deny 5.6.7.8;
   ```

2. **Geographic blocking** (if attack is international):
   ```nginx
   # Block non-IN traffic temporarily
   if ($geoip_country_code != "IN") {
     return 403;
   }
   ```

3. **Enable CAPTCHA**:
   - Force CAPTCHA after 3 failed attempts
   - Progressive delays

#### Investigation

1. **Target analysis**:
   - Are specific accounts targeted?
   - Or random username attempts?

2. **Credential stuffing check**:
   - Compare usernames against known breaches
   - Check Have I Been Pwned API

#### Recovery

1. **Gradual relaxation**:
   - Remove IP blocks after 24 hours
   - Monitor for resumed attacks

2. **User notification**:
   - Alert users with failed attempts
   - Force password reset if password compromised

---

### Type 3: Token Signing Key Compromise

#### Detection

- Tokens with valid structure but wrong signature
- JWKS endpoint returning unexpected keys
- Tokens validating in some regions but not others

#### Immediate Response

1. **Assume breach**:
   - Treat all current tokens as compromised
   - Prepare for mass revocation

2. **Rotate signing keys** (Supabase):
   ```
   Dashboard > Authentication > JWT Settings > Rotate Keys
   ```

3. **Clear JWKS cache globally**:
   ```bash
   # Invalidate all service caches
   kubectl rollout restart deployment/auth-gateway
   ```

#### Containment

1. **Mass token revocation**:
   ```sql
   -- Revoke all active tokens
   UPDATE auth.refresh_tokens
   SET revoked_at = NOW(),
       revocation_reason = 'key_compromise_rotation';
   ```

2. **Force global logout**:
   ```sql
   -- Invalidate all sessions
   TRUNCATE auth.sessions;
   ```

3. **Maintenance mode** (optional):
   ```nginx
   # Show maintenance page
   location / {
     return 503;
   }
   error_page 503 @maintenance;
   location @maintenance {
     rewrite ^(.*)$ /maintenance.html break;
   }
   ```

#### Recovery

1. **Key verification**:
   ```bash
   # Verify new JWKS
   curl https://your-project.supabase.co/auth/v1/certs | jq
   ```

2. **Gradual restore**:
   - Remove maintenance mode
   - Monitor auth success rates

3. **User communication**:
   ```
   Subject: Scheduled Maintenance Complete - Please Sign In Again
   
   We have completed security maintenance. Please sign in again 
   with your credentials. Your data is safe.
   ```

---

### Type 4: Insider Threat

#### Detection

- Unusual data access patterns by authenticated user
- After-hours access by privileged accounts
- Bulk data exports

#### Response

1. **Immediate suspension**:
   ```sql
   -- Disable account
   UPDATE auth.users
   SET disabled = true,
       disabled_reason = 'security_investigation'
   WHERE id = 'suspected-user-id';
   ```

2. **Preserve evidence**:
   ```bash
   # Copy logs before retention policy
   cp /var/log/khanect/access.log /secure/incident-logs/
   
   # Database audit snapshot
   pg_dump --table=audit_logs --where="user_id = 'suspected'" > evidence.sql
   ```

3. **Access review**:
   - What data was accessed?
   - Were there exports?
   - Who else was involved?

---

## Incident Response Playbook

### Phase 1: Detect (0-5 minutes)

```
□ Alert received (PagerDuty/Slack)
□ Acknowledge alert
□ Initial severity assessment
□ Notify on-call team member
□ Create incident channel/war room
```

### Phase 2: Assess (5-15 minutes)

```
□ Gather evidence from logs
□ Identify scope (users, tenants, data)
□ Confirm if incident is ongoing
□ Upgrade/downgrade severity if needed
□ Notify stakeholders
```

### Phase 3: Contain (15-60 minutes)

```
□ Stop ongoing damage
□ Revoke compromised credentials
□ Block malicious actors
□ Preserve evidence
□ Document all actions taken
```

### Phase 4: Investigate (1-24 hours)

```
□ Root cause analysis
□ Timeline reconstruction
□ Impact assessment
□ Identify preventive measures
```

### Phase 5: Recover (Ongoing)

```
□ Restore normal operations
□ Monitor for recurrence
□ Verify fixes
□ Close incident
```

### Phase 6: Post-Incident (24-72 hours)

```
□ Write incident report
□ Conduct post-mortem
□ Implement preventive measures
□ Update runbooks
□ Close the loop with stakeholders
```

---

## Communication Templates

### Internal Notification (Slack)

```
🚨 SECURITY INCIDENT - P1

Type: Token Replay Attack
Detected: 2024-01-01 00:00 UTC
Affected: ~50 users
Status: CONTAINED

Lead: @security-oncall
Channel: #incident-2024-01-01-replay

Key Actions Taken:
- Revoked affected refresh tokens
- Forced password resets
- Enabled enhanced monitoring

Next Update: 30 minutes
```

### External Notification (Users)

```
Subject: Important Security Update

Dear User,

We are writing to inform you of a security incident that affected 
your account. We have taken immediate action to protect your data.

What happened:
On [DATE], we detected suspicious activity involving authentication 
tokens. We immediately revoked all potentially affected tokens and 
reset account credentials.

What we did:
- Revoked all active sessions
- Reset your password (you'll need to create a new one)
- Enhanced monitoring on your account
- Investigated the incident

What you should do:
1. Create a new password when prompted
2. Review your account activity
3. Enable two-factor authentication
4. Contact us if you notice anything unusual

We sincerely apologize for any inconvenience.

Security Team
Khanect Omni Health
```

### Regulatory Notification (DPDP Act 2023)

India's Digital Personal Data Protection Act 2023 applies. If personal health data may have been accessed:

```
To: Data Protection Board of India, Affected Data Principals

Breach Notification - Khanect Omni Health

Date of Discovery: [DATE]
Breach Type: Unauthorized Access to Personal Health Data
Affected Data Principals: [NUMBER]
Data Involved: [TYPES]
Data Location: DOKS BLR1 (India)

Description:
[Detailed description of incident, response, and remediation]

Remedial Actions Taken:
[List of containment and recovery steps]

Contact: security@khanect.health
```

**Note**: All patient data is stored in India (DOKS BLR1 region) per DPDP Act compliance. Notification to the Data Protection Board is required for significant breaches.

---

## Evidence Preservation

### Log Retention

```bash
# Secure copy of relevant logs
INCIDENT_ID="INC-2024-001"
DATE="2024-01-01"

# Auth logs
grep $DATE /var/log/khanect/auth.log | \
  gzip > /secure/incidents/$INCIDENT_ID/auth.log.gz

# Access logs
grep $DATE /var/log/khanect/access.log | \
  gzip > /secure/incidents/$INCIDENT_ID/access.log.gz

# Application logs
kubectl logs deployment/auth-gateway --since=24h | \
  gzip > /secure/incidents/$INCIDENT_ID/k8s-logs.gz

# Database audit logs
pg_dump --table=audit_logs \
  --where="created_at >= '$DATE' AND created_at < '$DATE'::date + interval '1 day'" | \
  gzip > /secure/incidents/$INCIDENT_ID/audit.sql.gz

# Chain of custody
echo "Collected by: $(whoami) at $(date -Iseconds)" \
  > /secure/incidents/$INCIDENT_ID/MANIFEST.txt
```

### Evidence Storage

- Store in `/secure/incidents/` (encrypted at rest)
- Retention: 7 years (regulatory requirement)
- Access: Security team only
- Backup: Cross-region replication

---

## Recovery Procedures

### Service Restoration

```bash
# 1. Verify fix effectiveness
# Run for 10 minutes
watch -n 30 'curl -s http://localhost:9090/metrics | grep auth'

# 2. Gradual traffic restoration
# Start with 10% traffic
curl -X POST http://lb.khanect.health/admin/traffic \
  -d '{"service": "auth", "percentage": 10}'

# 3. Monitor for 30 minutes
# Check error rates, latency

# 4. Increase to 50%
curl -X POST http://lb.khanect.health/admin/traffic \
  -d '{"service": "auth", "percentage": 50}'

# 5. Full restoration
curl -X POST http://lb.khanect.health/admin/traffic \
  -d '{"service": "auth", "percentage": 100}'
```

### User Account Recovery

```sql
-- Re-enable accounts after investigation
UPDATE auth.users
SET disabled = false,
    disabled_reason = NULL,
    require_password_reset = true
WHERE id IN ('user1', 'user2');

-- Clear security flags
UPDATE auth.users
SET security_flags = '{}'
WHERE id IN ('user1', 'user2');
```

---

## Prevention Checklist

### Infrastructure

- [ ] JWKS cache with failover
- [ ] Rate limiting per IP and per user
- [ ] Geographic anomaly detection
- [ ] Real-time replay detection
- [ ] Automated key rotation

### Monitoring

- [ ] PagerDuty integration
- [ ] Slack notifications
- [ ] Automated response playbooks
- [ ] Weekly security reports
- [ ] Quarterly penetration testing

### Processes

- [ ] Annual security training
- [ ] Incident response drills
- [ ] Third-party security audits
- [ ] Bug bounty program
- [ ] Threat intelligence feeds

---

## Contact Information

| Role | Name | Contact | Backup |
|------|------|---------|--------|
| Security Lead | [Name] | security@khanect.health | [Name] |
| Engineering Lead | [Name] | eng-lead@khanect.health | [Name] |
| Legal | [Name] | legal@khanect.health | [Name] |
| PR/Comms | [Name] | comms@khanect.health | [Name] |

**Emergency Hotline**: +91-XXX-XXX-XXXX  
**Incident Slack**: #incidents-khanect  
**PagerDuty**: https://khanect.pagerduty.com

---

## Related Documentation

- [Architecture Documentation](./architecture.md) - System design
- [API Authentication Guide](./api-guide.md) - Client integration
- [Troubleshooting Runbook](./troubleshooting.md) - Common issues
- [Service README](../../services/backend/auth/README.md) - Service details
- [DPDP Act Compliance](../../docs/compliance/) - Data protection policies
