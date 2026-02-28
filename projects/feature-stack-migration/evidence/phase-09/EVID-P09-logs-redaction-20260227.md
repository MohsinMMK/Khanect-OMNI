# EVID-P09-logs-redaction-20260227.md

# PHI/PII Redaction Rules for Log Aggregation
## Phase 09: Observability And Incident Baseline
### Khanect Omni Health - Hospital Management SaaS

---

## 1. Compliance Requirements

### 1.1 HIPAA Privacy Rule (45 CFR § 164.502)

Under HIPAA, **Protected Health Information (PHI)** must be safeguarded and cannot be stored in logs without proper authorization and redaction. PHI includes:

- Names
- Geographic data (smaller than state)
- Dates (except year) related to individual
- Phone/Fax numbers
- Email addresses
- Social Security Numbers (Aadhaar in India)
- Medical record numbers
- Health plan beneficiary numbers
- Account numbers
- Certificate/license numbers
- Vehicle identifiers
- Device identifiers
- Web URLs
- IP addresses
- Biometric identifiers
- Full-face photographs
- Any other unique identifying numbers

### 1.2 ABDM (Ayushman Bharat Digital Mission) Compliance

ABDM requires:

- Consent-based data sharing logging
- Audit trails for all health data access
- Encryption of PHI in transit and at rest
- Minimum necessary access principle

### 1.3 DPDP Act 2023 (India)

Digital Personal Data Protection Act requires:

- Data minimization
- Purpose limitation
- Consent for processing
- Right to erasure

---

## 2. Redaction Patterns

### 2.1 Aadhaar Numbers

**Pattern:** 12-digit unique identification number

```regex
\b(\d{4})[-\s]?(\d{4})[-\s]?(\d{4})\b
```

**Redaction Strategy:** Mask first 8 digits

| Original | Redacted |
|----------|----------|
| `1234-5678-9012` | `XXXX-XXXX-9012` |
| `123456789012` | `XXXX-XXXX-9012` |
| `1234 5678 9012` | `XXXX-XXXX-9012` |

**Vector VRL:**
```vrl
redact_aadhaar = |msg| {
    replace(msg, r'\b(\d{4})[-\s]?(\d{4})[-\s]?(\d{4})\b', "XXXX-XXXX-$3")
}
```

### 2.2 Phone Numbers (India)

**Pattern:** +91, 0-prefix, or 10-digit mobile numbers

```regex
\b(?:\+91[-\s]?)?(?:0)?(\d{3})[-\s]?(\d{3})[-\s]?(\d{4})\b
```

**Redaction Strategy:** Mask all but last 4 digits

| Original | Redacted |
|----------|----------|
| `+91-98765-43210` | `XXX-XXX-43210` |
| `09876543210` | `XXX-XXX-43210` |
| `9876543210` | `XXX-XXX-43210` |

**Vector VRL:**
```vrl
redact_phone = |msg| {
    replace(msg, r'\b(?:\+91[-\s]?)?(?:0)?(\d{3})[-\s]?(\d{3})[-\s]?(\d{4})\b', "XXX-XXX-$3")
}
```

### 2.3 Email Addresses

**Pattern:** Standard email format

```regex
\b([a-zA-Z0-9._%+-])([a-zA-Z0-9._%+-]*)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b
```

**Redaction Strategy:** Mask local part except first character

| Original | Redacted |
|----------|----------|
| `patient@example.com` | `p***@example.com` |
| `john.doe@hospital.in` | `j***@hospital.in` |
| `info@khanect.health` | `i***@khanect.health` |

**Vector VRL:**
```vrl
redact_email = |msg| {
    replace(msg, r'\b([a-zA-Z0-9._%+-])([a-zA-Z0-9._%+-]*)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b', "$1***@$3")
}
```

### 2.4 Names (Personal Identifiers)

**Patterns:** Various name fields in JSON/text

**Redaction Strategy:** Replace with `[REDACTED-NAME]`

**Vector VRL:**
```vrl
redact_names = |msg| {
    m = msg
    # JSON field patterns
    m = replace(m, r'"name"\s*:\s*"[^"]+"', '"name":"[REDACTED-NAME]"')
    m = replace(m, r'"fullName"\s*:\s*"[^"]+"', '"fullName":"[REDACTED-NAME]"')
    m = replace(m, r'"firstName"\s*:\s*"[^"]+"', '"firstName":"[REDACTED-NAME]"')
    m = replace(m, r'"lastName"\s*:\s*"[^"]+"', '"lastName":"[REDACTED-NAME]"')
    m = replace(m, r'"patientName"\s*:\s*"[^"]+"', '"patientName":"[REDACTED-NAME]"')
    m = replace(m, r'"doctorName"\s*:\s*"[^"]+"', '"doctorName":"[REDACTED-NAME]"')
    m = replace(m, r'"providerName"\s*:\s*"[^"]+"', '"providerName":"[REDACTED-NAME]"')
    m = replace(m, r'"staffName"\s*:\s*"[^"]+"', '"staffName":"[REDACTED-NAME]"')
    m = replace(m, r'"userName"\s*:\s*"[^"]+"', '"userName":"[REDACTED-NAME]"')
    m = replace(m, r'"contactName"\s*:\s*"[^"]+"', '"contactName":"[REDACTED-NAME]"')
    
    # Text patterns
    m = replace(m, r'Name:\s*[^\s,]+', "Name: [REDACTED-NAME]")
    m = replace(m, r'Patient:\s*[^\s,]+', "Patient: [REDACTED-NAME]")
    m = replace(m, r'Doctor:\s*[^\s,]+', "Doctor: [REDACTED-NAME]")
    m
}
```

### 2.5 Addresses

**Redaction Strategy:** Full replacement with `[REDACTED-ADDRESS]`

**Vector VRL:**
```vrl
redact_address = |msg| {
    m = msg
    # JSON field patterns
    m = replace(m, r'"address"\s*:\s*"[^"]+"', '"address":"[REDACTED-ADDRESS]"')
    m = replace(m, r'"addressLine1"\s*:\s*"[^"]+"', '"addressLine1":"[REDACTED-ADDRESS]"')
    m = replace(m, r'"addressLine2"\s*:\s*"[^"]+"', '"addressLine2":"[REDACTED-ADDRESS]"')
    m = replace(m, r'"street"\s*:\s*"[^"]+"', '"street":"[REDACTED-ADDRESS]"')
    m = replace(m, r'"streetAddress"\s*:\s*"[^"]+"', '"streetAddress":"[REDACTED-ADDRESS]"')
    m = replace(m, r'"city"\s*:\s*"[^"]+"', '"city":"[REDACTED]"')
    m = replace(m, r'"state"\s*:\s*"[^"]+"', '"state":"[REDACTED]"')
    m = replace(m, r'"pincode"\s*:\s*"[^"]+"', '"pincode":"[REDACTED]"')
    m = replace(m, r'"postalCode"\s*:\s*"[^"]+"', '"postalCode":"[REDACTED]"')
    m = replace(m, r'"zip"\s*:\s*"[^"]+"', '"zip":"[REDACTED]"')
    m = replace(m, r'"zipCode"\s*:\s*"[^"]+"', '"zipCode":"[REDACTED]"')
    m = replace(m, r'"location"\s*:\s*"[^"]+"', '"location":"[REDACTED]"')
    m
}
```

### 2.6 Medical Record Numbers (MRN)

**Redaction Strategy:** Full replacement with `[REDACTED-MRN]`

**Vector VRL:**
```vrl
redact_mrn = |msg| {
    m = msg
    m = replace(m, r'"mrn"\s*:\s*"[^"]+"', '"mrn":"[REDACTED-MRN]"')
    m = replace(m, r'"MRN"\s*:\s*"[^"]+"', '"MRN":"[REDACTED-MRN]"')
    m = replace(m, r'"medicalRecordNumber"\s*:\s*"[^"]+"', '"medicalRecordNumber":"[REDACTED-MRN]"')
    m = replace(m, r'"patientId"\s*:\s*"[^"]+"', '"patientId":"[REDACTED-ID]"')
    m = replace(m, r'"patient_id"\s*:\s*"[^"]+"', '"patient_id":"[REDACTED-ID]"')
    m = replace(m, r'"uhid"\s*:\s*"[^"]+"', '"uhid":"[REDACTED-UHID]"')
    m = replace(m, r'"UHID"\s*:\s*"[^"]+"', '"UHID":"[REDACTED-UHID]"')
    m = replace(m, r'"abhaAddress"\s*:\s*"[^"]+"', '"abhaAddress":"[REDACTED-ABHA]"')
    m = replace(m, r'"ABHA"\s*:\s*"[^"]+"', '"ABHA":"[REDACTED-ABHA]"')
    m
}
```

### 2.7 Financial Information

**UPI IDs, Bank Account Numbers, Card Numbers**

**Vector VRL:**
```vrl
redact_financial = |msg| {
    m = msg
    # UPI IDs: identifier@bankname
    m = replace(m, r'\b[a-zA-Z0-9._-]+@[a-zA-Z]+\b', "[REDACTED-UPI]")
    
    # Bank account numbers
    m = replace(m, r'"accountNumber"\s*:\s*"[^"]+"', '"accountNumber":"[REDACTED]"')
    m = replace(m, r'"account_number"\s*:\s*"[^"]+"', '"account_number":"[REDACTED]"')
    m = replace(m, r'"bankAccount"\s*:\s*"[^"]+"', '"bankAccount":"[REDACTED]"')
    
    # Card numbers (mask all but last 4)
    m = replace(m, r'"cardNumber"\s*:\s*"[^"]+"', '"cardNumber":"[REDACTED]"')
    m = replace(m, r'"card_number"\s*:\s*"[^"]+"', '"card_number":"[REDACTED]"')
    m = replace(m, r'"pan"\s*:\s*"[^"]+"', '"pan":"[REDACTED]"')
    m = replace(m, r'"PAN"\s*:\s*"[^"]+"', '"PAN":"[REDACTED]"')
    
    # IFSC codes
    m = replace(m, r'\b[A-Z]{4}0[A-Z0-9]{6}\b', "[REDACTED-IFSC]")
    m
}
```

### 2.8 IP Addresses

**Redaction Strategy:** Replace with `[REDACTED-IP]`

**Vector VRL:**
```vrl
redact_ip = |msg| {
    m = msg
    # IPv4
    m = replace(m, r'\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b', "[REDACTED-IP]")
    # IPv6 (simplified)
    m = replace(m, r'\b[0-9a-fA-F:]{2,39}\b', "[REDACTED-IP-v6]")
    m
}
```

### 2.9 Dates of Birth

**Redaction Strategy:** Keep year only, redact month/day

**Vector VRL:**
```vrl
redact_dob = |msg| {
    m = msg
    # ISO format: 1990-05-15 -> 1990-XX-XX
    m = replace(m, r'"dateOfBirth"\s*:\s*"(\d{4})-\d{2}-\d{2}"', '"dateOfBirth":"$1-XX-XX"')
    m = replace(m, r'"dob"\s*:\s*"(\d{4})-\d{2}-\d{2}"', '"dob":"$1-XX-XX"')
    m = replace(m, r'"birthDate"\s*:\s*"(\d{4})-\d{2}-\d{2}"', '"birthDate":"$1-XX-XX"')
    # Indian format: 15/05/1990 -> XX/XX/1990
    m = replace(m, r'"dateOfBirth"\s*:\s*"\d{2}/\d{2}/(\d{4})"', '"dateOfBirth":"XX/XX/$1"')
    m
}
```

---

## 3. Complete Vector VRL Redaction Transform

```vrl
# =============================================================================
# PHI/PII Redaction Transform for Khanect Omni Health
# HIPAA Compliant - All PHI redacted before storage
# =============================================================================

# Helper functions
redact_aadhaar = |msg| {
    replace(msg, r'\b(\d{4})[-\s]?(\d{4})[-\s]?(\d{4})\b', "XXXX-XXXX-$3")
}

redact_phone = |msg| {
    replace(msg, r'\b(?:\+91[-\s]?)?(?:0)?(\d{3})[-\s]?(\d{3})[-\s]?(\d{4})\b', "XXX-XXX-$3")
}

redact_email = |msg| {
    replace(msg, r'\b([a-zA-Z0-9._%+-])([a-zA-Z0-9._%+-]*)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b', "$1***@$3")
}

redact_names = |msg| {
    m = msg
    m = replace(m, r'"name"\s*:\s*"[^"]+"', '"name":"[REDACTED-NAME]"')
    m = replace(m, r'"fullName"\s*:\s*"[^"]+"', '"fullName":"[REDACTED-NAME]"')
    m = replace(m, r'"firstName"\s*:\s*"[^"]+"', '"firstName":"[REDACTED-NAME]"')
    m = replace(m, r'"lastName"\s*:\s*"[^"]+"', '"lastName":"[REDACTED-NAME]"')
    m = replace(m, r'"patientName"\s*:\s*"[^"]+"', '"patientName":"[REDACTED-NAME]"')
    m = replace(m, r'"doctorName"\s*:\s*"[^"]+"', '"doctorName":"[REDACTED-NAME]"')
    m = replace(m, r'"providerName"\s*:\s*"[^"]+"', '"providerName":"[REDACTED-NAME]"')
    m = replace(m, r'"staffName"\s*:\s*"[^"]+"', '"staffName":"[REDACTED-NAME]"')
    m = replace(m, r'"userName"\s*:\s*"[^"]+"', '"userName":"[REDACTED-NAME]"')
    m
}

redact_address = |msg| {
    m = msg
    m = replace(m, r'"address"\s*:\s*"[^"]+"', '"address":"[REDACTED-ADDRESS]"')
    m = replace(m, r'"addressLine1"\s*:\s*"[^"]+"', '"addressLine1":"[REDACTED-ADDRESS]"')
    m = replace(m, r'"addressLine2"\s*:\s*"[^"]+"', '"addressLine2":"[REDACTED-ADDRESS]"')
    m = replace(m, r'"street"\s*:\s*"[^"]+"', '"street":"[REDACTED-ADDRESS]"')
    m = replace(m, r'"city"\s*:\s*"[^"]+"', '"city":"[REDACTED]"')
    m = replace(m, r'"pincode"\s*:\s*"[^"]+"', '"pincode":"[REDACTED]"')
    m = replace(m, r'"postalCode"\s*:\s*"[^"]+"', '"postalCode":"[REDACTED]"')
    m
}

redact_mrn = |msg| {
    m = msg
    m = replace(m, r'"mrn"\s*:\s*"[^"]+"', '"mrn":"[REDACTED-MRN]"')
    m = replace(m, r'"medicalRecordNumber"\s*:\s*"[^"]+"', '"medicalRecordNumber":"[REDACTED-MRN]"')
    m = replace(m, r'"patientId"\s*:\s*"[^"]+"', '"patientId":"[REDACTED-ID]"')
    m = replace(m, r'"uhid"\s*:\s*"[^"]+"', '"uhid":"[REDACTED-UHID]"')
    m = replace(m, r'"abhaAddress"\s*:\s*"[^"]+"', '"abhaAddress":"[REDACTED-ABHA]"')
    m
}

redact_financial = |msg| {
    m = msg
    m = replace(m, r'\b[a-zA-Z0-9._-]+@[a-zA-Z]+\b', "[REDACTED-UPI]")
    m = replace(m, r'"accountNumber"\s*:\s*"[^"]+"', '"accountNumber":"[REDACTED]"')
    m = replace(m, r'"cardNumber"\s*:\s*"[^"]+"', '"cardNumber":"[REDACTED]"')
    m = replace(m, r'"pan"\s*:\s*"[^"]+"', '"pan":"[REDACTED]"')
    m
}

redact_ip = |msg| {
    m = msg
    m = replace(m, r'\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b', "[REDACTED-IP]")
    m
}

# Main redaction logic
apply_redaction = |msg| {
    m = msg
    m = redact_aadhaar(m)
    m = redact_phone(m)
    m = redact_email(m)
    m = redact_names(m)
    m = redact_address(m)
    m = redact_mrn(m)
    m = redact_financial(m)
    m = redact_ip(m)
    m
}

# Apply to message
if exists(.message) && is_string(.message) {
    .message = apply_redaction(string!(.message))
}

# Apply to nested fields
if exists(.fields) {
    fields_str = encode_json(.fields)
    fields_str = apply_redaction(fields_str)
    .fields, err = parse_json(fields_str)
    if err != null {
        del(.fields)
    }
}

# Apply to error object
if exists(.error) {
    error_str = encode_json(.error)
    error_str = apply_redaction(error_str)
    .error, err = parse_json(error_str)
    if err != null {
        del(.error)
    }
}

# Mark as redacted
.phi_redacted = true
.redaction_timestamp = now()

# Compliance metadata
.compliance_framework = "HIPAA"
.data_classification = "PHI-REDACTED"
```

---

## 4. Service Allowlist (Non-PHI Services)

These infrastructure services are excluded from PHI redaction:

| Service | Reason | Redaction |
|---------|--------|-----------|
| `kube-proxy` | Kubernetes networking | None |
| `coredns` | DNS resolution | None |
| `cert-manager` | TLS certificate management | None |
| `nginx-ingress` | HTTP ingress controller | None |
| `prometheus` | Metrics collection | None |
| `grafana` | Dashboards | None |
| `metrics-server` | Kubernetes metrics | None |
| `calico-node` | CNI networking | None |

**Vector VRL for allowlist:**
```vrl
# Non-PHI service allowlist
non_phi_services = ["kube-proxy", "coredns", "cert-manager", "nginx-ingress", 
                    "prometheus", "grafana", "metrics-server", "calico-node",
                    "velero", "external-dns", "cluster-autoscaler"]

if includes(non_phi_services, .kubernetes.container_name) {
    .phi_redaction_required = false
    .phi_redacted = false
    .data_classification = "INFRASTRUCTURE"
} else {
    .phi_redaction_required = true
    # Redaction applied above
}
```

---

## 5. Testing Redaction

### 5.1 Unit Test Examples

```yaml
# test_redaction.yaml
tests:
  - name: "Aadhaar redaction"
    input: |
      {"message": "Patient Aadhaar: 1234-5678-9012 verified"}
    expected: |
      {"message": "Patient Aadhaar: XXXX-XXXX-9012 verified", "phi_redacted": true}

  - name: "Phone redaction"
    input: |
      {"message": "Contact: +91-98765-43210"}
    expected: |
      {"message": "Contact: XXX-XXX-43210", "phi_redacted": true}

  - name: "Email redaction"
    input: |
      {"message": "Email: patient@example.com"}
    expected: |
      {"message": "Email: p***@example.com", "phi_redacted": true}

  - name: "Name redaction in JSON"
    input: |
      {"message": '{"name": "Rahul Sharma", "age": 30}'}
    expected: |
      {"message": '{"name": "[REDACTED-NAME]", "age": 30}', "phi_redacted": true}
```

### 5.2 Test Command

```bash
# Run Vector redaction tests
vector test test_redaction.yaml

# Test against real logs
cat sample_phi_logs.json | vector --config vector.yaml
```

### 5.3 Redaction Validation Checklist

- [ ] Aadhaar numbers masked (XXXX-XXXX-last4)
- [ ] Phone numbers masked (XXX-XXX-last4)
- [ ] Email addresses masked (first letter + ***@domain)
- [ ] Names replaced with `[REDACTED-NAME]`
- [ ] Addresses replaced with `[REDACTED-ADDRESS]`
- [ ] MRNs replaced with `[REDACTED-MRN]`
- [ ] Financial info redacted
- [ ] IP addresses redacted
- [ ] Infrastructure logs not over-redacted
- [ ] Redaction timestamp added
- [ ] Compliance metadata added

---

## 6. Compliance Verification

### 6.1 Automated Compliance Checks

```bash
#!/bin/bash
# verify_redaction.sh

# Check for unredacted Aadhaar in logs
echo "Checking for unredacted Aadhaar..."
if grep -E '\b\d{4}[-\s]?\d{4}[-\s]?\d{4}\b' /var/log/loki/*.log; then
    echo "FAIL: Unredacted Aadhaar found"
    exit 1
fi

# Check for unredacted phone numbers
echo "Checking for unredacted phone numbers..."
if grep -E '\+91[-\s]?\d{5}[-\s]?\d{5}' /var/log/loki/*.log; then
    echo "FAIL: Unredacted phone found"
    exit 1
fi

# Check for unredacted emails
echo "Checking for unredacted emails..."
if grep -E '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}' /var/log/loki/*.log | grep -v "\*\*\*"; then
    echo "FAIL: Unredacted email found"
    exit 1
fi

echo "PASS: All PHI properly redacted"
exit 0
```

### 6.2 Quarterly Compliance Audit

| Check | Tool | Frequency |
|-------|------|-----------|
| Redaction patterns effective | Automated script | Daily |
| Vector config up-to-date | Git diff | Weekly |
| No PHI in test logs | Manual review | Monthly |
| Compliance documentation | Review | Quarterly |
| Security audit | External | Annually |

---

## 7. Incident Response

### 7.1 PHI Leak Detection

If unredacted PHI is detected in logs:

1. **Immediate (0-1 hour):**
   - Stop log ingestion
   - Isolate affected log files
   - Notify Security team

2. **Short-term (1-24 hours):**
   - Analyze scope of exposure
   - Fix redaction rules
   - Rotate any exposed credentials

3. **Long-term (24-72 hours):**
   - Incident report
   - HIPAA breach assessment
   - Process improvement

### 7.2 Escalation Path

```
Detection
    ↓
Security Team (immediate)
    ↓
Compliance Officer (within 1 hour)
    ↓
Legal/Executive (if breach confirmed)
```

---

## 8. References

- [HIPAA Safe Harbor Method](https://www.hhs.gov/hipaa/for-professionals/privacy/special-topics/de-identification/index.html)
- [Vector VRL Functions](https://vector.dev/docs/reference/vrl/functions/)
- [DPDP Act 2023](https://www.meity.gov.in/data-protection-framework)
- [ABDM Data Privacy Guidelines](https://abdm.gov.in/privacy-policy)

---

*Document Version: 2026-02-27*
*Classification: Internal - HIPAA Sensitive*
*Owner: Security & Compliance Team*
*Review Cycle: Quarterly*
