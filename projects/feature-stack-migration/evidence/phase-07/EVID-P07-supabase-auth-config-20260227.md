# Supabase Auth (GoTrue) Configuration

**Phase:** 07 - Self-Hosted Supabase Platform Build  
**Project:** Khanect Omni Health (Hospital Management SaaS)  
**Target:** BLR1 DOKS Cluster (Namespace: supabase)  
**Date:** 2026-02-27  
**Document ID:** EVID-P07-supabase-auth-config-20260227

---

## 1. Overview

GoTrue is the authentication service for Supabase, providing JWT-based authentication with support for multiple identity providers, MFA, and HIPAA-compliant security controls.

---

## 2. JWT Configuration

### 2.1 JWT Settings

| Setting | Value | Description |
|---------|-------|-------------|
| `GOTRUE_JWT_EXP` | 3600 | Token expiry in seconds (1 hour) |
| `GOTRUE_JWT_AUD` | authenticated | JWT audience claim |
| `GOTRUE_JWT_DEFAULT_GROUP_NAME` | authenticated | Default user group |
| `JWT_SECRET` | 256-bit random | Signing secret (from secrets) |

### 2.2 JWT Secret Generation

```bash
# Generate a 256-bit JWT secret (32 bytes = 64 hex chars)
JWT_SECRET=$(openssl rand -hex 32)
echo $JWT_SECRET

# Generate anon key (JWT with anon role)
ANON_KEY=$(supabase gen types typescript --local)

# Generate service role key
SERVICE_ROLE_KEY=$(supabase gen types typescript --local --role service_role)
```

### 2.3 JWT Claims Structure

```json
{
  "aud": "authenticated",
  "exp": 1740652800,
  "sub": "uuid-user-id",
  "email": "doctor@hospital.com",
  "phone": "+919876543210",
  "app_metadata": {
    "provider": "email",
    "providers": ["email"]
  },
  "user_metadata": {
    "full_name": "Dr. Smith",
    "tenant_id": "hospital-001"
  },
  "role": "authenticated",
  "aal": "aal1",
  "amr": [
    {"method": "otp", "timestamp": 1740652500}
  ],
  "session_id": "session-uuid"
}
```

---

## 3. Email Provider Configuration (Resend)

### 3.1 Resend SMTP Settings

| Setting | Value |
|---------|-------|
| `GOTRUE_SMTP_ADMIN_EMAIL` | noreply@khanect.io |
| `GOTRUE_SMTP_HOST` | smtp.resend.com |
| `GOTRUE_SMTP_PORT` | 587 |
| `GOTRUE_SMTP_USER` | resend |
| `GOTRUE_SMTP_PASS` | ${RESEND_API_KEY} |
| `GOTRUE_SMTP_MAX_FREQUENCY` | 1s |

### 3.2 Email Templates (Custom)

```html
<!-- Confirmation Email -->
<!DOCTYPE html>
<html>
<head>
    <title>Confirm your Khanect account</title>
</head>
<body>
    <h2>Welcome to Khanect Healthcare Platform</h2>
    <p>Hi {{ .Data.full_name }},</p>
    <p>Please confirm your email address by clicking the link below:</p>
    <a href="{{ .ConfirmationURL }}" style="padding: 12px 24px; background: #0070f3; color: white; text-decoration: none; border-radius: 4px;">
        Confirm Email
    </a>
    <p>If you didn't create this account, please ignore this email.</p>
    <p>This link expires in 24 hours.</p>
    <hr>
    <p style="font-size: 12px; color: #666;">
        Khanect Healthcare Solutions Pvt Ltd<br>
        This email contains confidential health information.
    </p>
</body>
</html>
```

### 3.3 Email Hook Configuration

```go
// GoTrue email hook for custom processing
package main

import (
    "context"
    "net/http"
)

type EmailHookRequest struct {
    Email   string                 `json:"email"`
    Type    string                 `json:"type"`
    Data    map[string]interface{} `json:"data"`
}

func EmailHook(w http.ResponseWriter, r *http.Request) {
    var req EmailHookRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        http.Error(w, err.Error(), http.StatusBadRequest)
        return
    }
    
    // Log for HIPAA audit
    log.Printf("[AUDIT] Email sent to %s (type: %s)", req.Email, req.Type)
    
    // Custom processing
    switch req.Type {
    case "confirmation":
        // Add custom tracking
    case "recovery":
        // Security alert
    case "magiclink":
        // Verify allowed domains
    }
    
    w.WriteHeader(http.StatusOK)
}
```

---

## 4. OAuth Providers Configuration

### 4.1 Google OAuth

| Setting | Value |
|---------|-------|
| `GOTRUE_EXTERNAL_GOOGLE_ENABLED` | true |
| `GOTRUE_EXTERNAL_GOOGLE_CLIENT_ID` | ${GOOGLE_CLIENT_ID} |
| `GOTRUE_EXTERNAL_GOOGLE_SECRET` | ${GOOGLE_CLIENT_SECRET} |
| `GOTRUE_EXTERNAL_GOOGLE_REDIRECT_URI` | https://supabase.blr1.khanect.io/auth/v1/callback |
| `GOTRUE_EXTERNAL_GOOGLE_SKIP_NONCE_CHECK` | false |

### 4.2 Apple OAuth (for iOS apps)

| Setting | Value |
|---------|-------|
| `GOTRUE_EXTERNAL_APPLE_ENABLED` | true |
| `GOTRUE_EXTERNAL_APPLE_CLIENT_ID` | ${APPLE_CLIENT_ID} |
| `GOTRUE_EXTERNAL_APPLE_SECRET` | ${APPLE_CLIENT_SECRET} |
| `GOTRUE_EXTERNAL_APPLE_REDIRECT_URI` | https://supabase.blr1.khanect.io/auth/v1/callback |

### 4.3 OAuth Provider Setup

```sql
-- Enable OAuth providers in auth schema
INSERT INTO auth.providers (id, enabled) VALUES
    ('google', true),
    ('apple', true)
ON CONFLICT (id) DO UPDATE SET enabled = true;

-- OAuth user linking (merge accounts by email)
CREATE OR REPLACE FUNCTION link_oauth_account()
RETURNS TRIGGER AS $$
BEGIN
    -- If email exists, link to existing user
    UPDATE auth.identities
    SET user_id = (
        SELECT id FROM auth.users 
        WHERE email = NEW.email AND id != NEW.id
        LIMIT 1
    )
    WHERE user_id = NEW.id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## 5. Phone/SMS Provider (Twilio for India)

### 5.1 Twilio Configuration

| Setting | Value |
|---------|-------|
| `GOTRUE_SMS_PROVIDER` | twilio |
| `GOTRUE_SMS_TWILIO_ACCOUNT_SID` | ${TWILIO_ACCOUNT_SID} |
| `GOTRUE_SMS_TWILIO_AUTH_TOKEN` | ${TWILIO_AUTH_TOKEN} |
| `GOTRUE_SMS_TWILIO_MESSAGE_SERVICE_SID` | ${TWILIO_MESSAGE_SERVICE_SID} |
| `GOTRUE_SMS_TEMPLATE` | Your Khanect verification code is {{ .Code }} |
| `GOTRUE_SMS_OTP_EXP` | 600 |
| `GOTRUE_SMS_OTP_LENGTH` | 6 |

### 5.2 India-Specific Configuration

```go
// Phone number validation for India
func validateIndianPhone(phone string) error {
    // Must start with +91
    if !strings.HasPrefix(phone, "+91") {
        return errors.New("Indian phone numbers must start with +91")
    }
    
    // Must be 10 digits after +91
    digits := strings.TrimPrefix(phone, "+91")
    if len(digits) != 10 {
        return errors.New("Indian phone numbers must have 10 digits")
    }
    
    // Valid Indian mobile prefixes
    validPrefixes := []string{"6", "7", "8", "9"}
    firstDigit := string(digits[0])
    if !contains(validPrefixes, firstDigit) {
        return errors.New("Invalid Indian mobile number prefix")
    }
    
    return nil
}

// Rate limiting for Indian numbers
func checkSMSRateLimit(phone string) error {
    // Max 5 SMS per hour per number
    // Max 20 SMS per day per number
    // Implemented via Redis
}
```

### 5.3 SMS Template (Multi-language)

```go
// SMS templates for different languages
var smsTemplates = map[string]string{
    "en": "Your Khanect verification code is {{ .Code }}. Valid for 10 minutes.",
    "hi": "आपका Khanect सत्यापन कोड {{ .Code }} है। यह 10 मिनट के लिए वैध है।",
    "ta": "உங்கள் Khanect சரிபார்ப்புக் குறியீடு {{ .Code }}. இது 10 நிமிடங்களுக்கு செல்லுபடியாகும்.",
    "te": "మీ Khanect ధృవీకరణ కోడ్ {{ .Code }}. ఇది 10 నిమిషాల వరకు చెల్లుబాటు అవుతుంది.",
    "kn": "ನಿಮ್ಮ Khanect ಪರಿಶೀಲನೆ ಕೋಡ್ {{ .Code }}. ಇದು 10 ನಿಮಿಷಗಳವರೆಗೆ ಮಾನ್ಯವಾಗಿದೆ.",
    "mr": "तुमचा Khanect सत्यापन कोड {{ .Code }} आहे. हा 10 मिनिटांसाठी वैध आहे.",
    "bn": "আপনার Khanect যাচাইকরণ কোড {{ .Code }}। এটি 10 মিনিটের জন্য বৈধ।",
}
```

---

## 6. Password Policy (HIPAA-Compliant)

### 6.1 Password Requirements

| Setting | Value | HIPAA Reference |
|---------|-------|-----------------|
| `GOTRUE_PASSWORD_MIN_LENGTH` | 12 | Strong authentication |
| `GOTRUE_PASSWORD_REQUIRED_CHARACTERS` | Mixed case + numbers + symbols | Complexity requirements |
| Max age | 90 days | Password rotation |
| History | 12 passwords | Prevent reuse |
| Lockout | 5 attempts | Brute force protection |

### 6.2 Password Complexity Rules

```go
// Password validation
func validatePassword(password string) error {
    if len(password) < 12 {
        return errors.New("Password must be at least 12 characters")
    }
    
    var (
        hasLower   = regexp.MustCompile(`[a-z]`).MatchString(password)
        hasUpper   = regexp.MustCompile(`[A-Z]`).MatchString(password)
        hasNumber  = regexp.MustCompile(`[0-9]`).MatchString(password)
        hasSpecial = regexp.MustCompile(`[!@#$%^&*()]`).MatchString(password)
    )
    
    if !hasLower {
        return errors.New("Password must contain lowercase letters")
    }
    if !hasUpper {
        return errors.New("Password must contain uppercase letters")
    }
    if !hasNumber {
        return errors.New("Password must contain numbers")
    }
    if !hasSpecial {
        return errors.New("Password must contain special characters (!@#$%^&*())")
    }
    
    // Check against common passwords
    if isCommonPassword(password) {
        return errors.New("Password is too common")
    }
    
    return nil
}
```

### 6.3 Password History Table

```sql
-- Password history for HIPAA compliance
CREATE TABLE auth.password_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for efficient lookup
CREATE INDEX idx_password_history_user ON auth.password_history(user_id, created_at DESC);

-- Check password reuse
CREATE OR REPLACE FUNCTION check_password_reuse()
RETURNS TRIGGER AS $$
BEGIN
    -- Check last 12 passwords
    IF EXISTS (
        SELECT 1 FROM auth.password_history
        WHERE user_id = NEW.id
        AND created_at > NOW() - INTERVAL '90 days'
        AND password_hash = crypt(NEW.encrypted_password, password_hash)
        ORDER BY created_at DESC
        LIMIT 12
    ) THEN
        RAISE EXCEPTION 'Password has been used recently';
    END IF;
    
    -- Store old password in history
    INSERT INTO auth.password_history (user_id, password_hash)
    VALUES (NEW.id, OLD.encrypted_password);
    
    -- Clean up old entries (keep 12)
    DELETE FROM auth.password_history
    WHERE user_id = NEW.id
    AND id NOT IN (
        SELECT id FROM auth.password_history
        WHERE user_id = NEW.id
        ORDER BY created_at DESC
        LIMIT 12
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER password_history_trigger
    BEFORE UPDATE OF encrypted_password ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION check_password_reuse();
```

---

## 7. MFA (Multi-Factor Authentication)

### 7.1 MFA Configuration

| Setting | Value |
|---------|-------|
| `GOTRUE_MFA_ENABLED` | true |
| `GOTRUE_MFA_CHALLENGE_EXPIRY_DURATION` | 300 |
| `GOTRUE_MFA_FACTOR_MAX_ENROLLED` | 10 |
| `GOTRUE_MFA_TOTP_ENROLLED` | true |
| `GOTRUE_MFA_PHONE_ENROLLED` | true |

### 7.2 TOTP Configuration

```typescript
// Client-side TOTP enrollment
async function enrollTOTP() {
    const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp'
    });
    
    if (error) throw error;
    
    // Display QR code for user to scan
    const qrCode = data.totp.qr_code;  // Base64 encoded
    const secret = data.totp.secret;     // Manual entry
    
    return { qrCode, secret, factorId: data.id };
}

// Verify TOTP
async function verifyTOTP(factorId: string, code: string) {
    const { data, error } = await supabase.auth.mfa.challenge({
        factorId
    });
    
    if (error) throw error;
    
    const { data: verifyData, error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: data.id,
        code
    });
    
    return verifyData;
}
```

### 7.3 Phone MFA (SMS)

```typescript
// Enroll phone for MFA
async function enrollPhoneMFA(phone: string) {
    const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'phone',
        friendlyName: 'Mobile Phone',
        phone
    });
    
    if (error) throw error;
    return data;
}

// Challenge phone MFA
async function challengePhoneMFA(factorId: string) {
    const { data, error } = await supabase.auth.mfa.challenge({
        factorId
    });
    
    // SMS is sent automatically
    return data;
}
```

### 7.4 AAL (Authenticator Assurance Level)

```sql
-- Enforce MFA for healthcare providers
CREATE POLICY enforce_mfa_for_providers ON appointments
    FOR ALL USING (
        auth.jwt()->>'aal' = 'aal2' 
        OR auth.jwt()->>'role' != 'provider'
    );

-- Require MFA for PHI access
CREATE POLICY phi_mfa_required ON patient_records
    FOR SELECT USING (
        auth.jwt()->>'aal' = 'aal2'
    );
```

---

## 8. Hook Configuration

### 8.1 Webhook Configuration

| Setting | Value |
|---------|-------|
| `GOTRUE_WEBHOOK_URL` | https://api.khanect.io/v1/auth/webhook |
| `GOTRUE_WEBHOOK_EVENTS` | user.signup,user.confirmed,user.login,user.logout |
| `GOTRUE_WEBHOOK_RETRIES` | 3 |
| `GOTRUE_WEBHOOK_TIMEOUT_SEC` | 5 |
| `GOTRUE_WEBHOOK_SECRET` | ${WEBHOOK_SECRET} |

### 8.2 Webhook Handler

```typescript
// Next.js webhook handler
import { createHmac } from 'crypto';

export async function POST(request: Request) {
    const body = await request.text();
    const signature = request.headers.get('x-webhook-signature');
    
    // Verify webhook signature
    const expectedSignature = createHmac('sha256', process.env.GOTRUE_WEBHOOK_SECRET!)
        .update(body)
        .digest('hex');
    
    if (signature !== expectedSignature) {
        return new Response('Invalid signature', { status: 401 });
    }
    
    const event = JSON.parse(body);
    
    switch (event.type) {
        case 'user.signup':
            await handleUserSignup(event.user);
            break;
        case 'user.confirmed':
            await handleUserConfirmed(event.user);
            break;
        case 'user.login':
            await handleUserLogin(event.user, event);
            break;
        case 'user.logout':
            await handleUserLogout(event.user);
            break;
    }
    
    return new Response('OK');
}

async function handleUserSignup(user: any) {
    // Create user profile
    // Send welcome email
    // Initialize tenant settings
}

async function handleUserLogin(user: any, event: any) {
    // Log for HIPAA audit
    await supabase.from('auth_audit_logs').insert({
        user_id: user.id,
        event: 'login',
        ip_address: event.ip,
        user_agent: event.user_agent,
        timestamp: new Date().toISOString()
    });
}
```

### 8.3 Custom Claims Hook

```sql
-- Add custom claims to JWT
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb AS $$
DECLARE
    user_tenant_id UUID;
    user_role TEXT;
BEGIN
    -- Get user's tenant
    SELECT tenant_id, role INTO user_tenant_id, user_role
    FROM public.profiles
    WHERE id = (event->>'user_id')::UUID;
    
    -- Add custom claims
    event := event || jsonb_build_object(
        'app_metadata', (event->'app_metadata') || jsonb_build_object(
            'tenant_id', user_tenant_id,
            'role', user_role,
            'permissions', ARRAY['read:patients', 'write:appointments']
        )
    );
    
    RETURN event;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permission
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) TO supabase_auth_admin;
```

---

## 9. Site URL and Redirect URLs

### 9.1 Allowed Redirect URLs

| URL | Purpose |
|-----|---------|
| `https://khanect.io/*` | Main web app |
| `https://app.khanect.io/*` | Admin dashboard |
| `https://patient.khanect.io/*` | Patient portal |
| `https://staff.khanect.io/*` | Staff portal |
| `io.khanect.patient://*` | Patient mobile app (iOS) |
| `io.khanect.staff://*` | Staff mobile app (iOS) |
| `com.khanect.patient://*` | Patient mobile app (Android) |
| `com.khanect.staff://*` | Staff mobile app (Android) |

### 9.2 Configuration

```ini
GOTRUE_SITE_URL=https://khanect.io
GOTRUE_URI_ALLOW_LIST=https://khanect.io/*,https://app.khanect.io/*,https://patient.khanect.io/*,https://staff.khanect.io/*,io.khanect.patient://*,io.khanect.staff://*,com.khanect.patient://*,com.khanect.staff://*
```

---

## 10. Rate Limiting

### 10.1 Rate Limit Settings

| Endpoint | Limit | Window |
|----------|-------|--------|
| Email sent | 5 | per minute |
| SMS sent | 5 | per minute |
| Token refresh | 150 | per 5 minutes |
| Signup | 10 | per hour |
| Verify | 10 | per minute |
| Login | 30 | per 5 minutes |

### 10.2 Rate Limit Headers

```ini
GOTRUE_RATE_LIMIT_HEADER=X-Forwarded-For
GOTRUE_RATE_LIMIT_EMAIL_SENT=5
GOTRUE_RATE_LIMIT_SMS_SENT=5
GOTRUE_RATE_LIMIT_TOKEN_REFRESH=150
GOTRUE_RATE_LIMIT_SIGNUP=10
GOTRUE_RATE_LIMIT_VERIFY=10
```

---

## 11. Security Settings

### 11.1 Security Configuration

| Setting | Value | Purpose |
|---------|-------|---------|
| `GOTRUE_DISABLE_SIGNUP` | false | Allow new registrations |
| `GOTRUE_MAILER_AUTOCONFIRM` | false | Require email verification |
| `GOTRUE_SMS_AUTOCONFIRM` | false | Require SMS verification |
| `GOTRUE_MAILER_SECURE_EMAIL_CHANGE_ENABLED` | true | Verify email changes |
| `GOTRUE_SMS_MAX_FREQUENCY` | 60s | SMS rate limiting |

### 11.2 Session Configuration

```sql
-- Session timeout (1 hour)
ALTER TABLE auth.sessions
    ADD COLUMN IF NOT EXISTS max_lifetime INTERVAL DEFAULT '1 hour';

-- Refresh token rotation
CREATE OR REPLACE FUNCTION rotate_refresh_token()
RETURNS TRIGGER AS $$
BEGIN
    -- Invalidate old refresh token
    UPDATE auth.refresh_tokens
    SET revoked = true
    WHERE token = OLD.refresh_token;
    
    -- Log rotation for security
    INSERT INTO auth.security_events (
        user_id,
        event_type,
        description
    ) VALUES (
        NEW.user_id,
        'token_rotation',
        'Refresh token rotated'
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## 12. Complete Environment Configuration

```yaml
# auth-deployment.yaml - Environment variables
apiVersion: apps/v1
kind: Deployment
metadata:
  name: supabase-auth
  namespace: supabase
spec:
  replicas: 2
  selector:
    matchLabels:
      app: supabase-auth
  template:
    metadata:
      labels:
        app: supabase-auth
    spec:
      containers:
        - name: auth
          image: supabase/gotrue:v2.145.0
          ports:
            - containerPort: 9999
          env:
            # API
            - name: GOTRUE_API_HOST
              value: "0.0.0.0"
            - name: GOTRUE_API_PORT
              value: "9999"
            
            # Database
            - name: GOTRUE_DB_DRIVER
              value: "postgres"
            - name: GOTRUE_DB_DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: supabase-db-credentials
                  key: DATABASE_URL
            
            # JWT
            - name: GOTRUE_JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: supabase-jwt
                  key: JWT_SECRET
            - name: GOTRUE_JWT_EXP
              value: "3600"
            - name: GOTRUE_JWT_AUD
              value: "authenticated"
            
            # Site URLs
            - name: GOTRUE_SITE_URL
              value: "https://khanect.io"
            - name: GOTRUE_URI_ALLOW_LIST
              value: "https://khanect.io/*,https://app.khanect.io/*,https://patient.khanect.io/*,https://staff.khanect.io/*,io.khanect.patient://*,io.khanect.staff://*,com.khanect.patient://*,com.khanect.staff://*"
            
            # Password Policy
            - name: GOTRUE_PASSWORD_MIN_LENGTH
              value: "12"
            
            # SMTP (Resend)
            - name: GOTRUE_SMTP_ADMIN_EMAIL
              value: "noreply@khanect.io"
            - name: GOTRUE_SMTP_HOST
              value: "smtp.resend.com"
            - name: GOTRUE_SMTP_PORT
              value: "587"
            - name: GOTRUE_SMTP_USER
              value: "resend"
            - name: GOTRUE_SMTP_PASS
              valueFrom:
                secretKeyRef:
                  name: supabase-auth-secrets
                  key: RESEND_API_KEY
            
            # Twilio (India SMS)
            - name: GOTRUE_SMS_PROVIDER
              value: "twilio"
            - name: GOTRUE_SMS_TWILIO_ACCOUNT_SID
              valueFrom:
                secretKeyRef:
                  name: supabase-auth-secrets
                  key: TWILIO_ACCOUNT_SID
            - name: GOTRUE_SMS_TWILIO_AUTH_TOKEN
              valueFrom:
                secretKeyRef:
                  name: supabase-auth-secrets
                  key: TWILIO_AUTH_TOKEN
            - name: GOTRUE_SMS_TWILIO_MESSAGE_SERVICE_SID
              valueFrom:
                secretKeyRef:
                  name: supabase-auth-secrets
                  key: TWILIO_MESSAGE_SERVICE_SID
            
            # MFA
            - name: GOTRUE_MFA_ENABLED
              value: "true"
            - name: GOTRUE_MFA_CHALLENGE_EXPIRY_DURATION
              value: "300"
            
            # Webhooks
            - name: GOTRUE_WEBHOOK_URL
              value: "https://api.khanect.io/v1/auth/webhook"
            - name: GOTRUE_WEBHOOK_EVENTS
              value: "user.signup,user.confirmed,user.login"
            - name: GOTRUE_WEBHOOK_SECRET
              valueFrom:
                secretKeyRef:
                  name: supabase-auth-secrets
                  key: WEBHOOK_SECRET
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              cpu: 500m
              memory: 512Mi
```

---

## 13. Resource Allocation

| Component | CPU Request | CPU Limit | Memory Request | Memory Limit |
|-----------|-------------|-----------|----------------|--------------|
| GoTrue Auth | 100m | 500m | 128Mi | 512Mi |

**Phase 06 Quotas:** 8 CPU, 16Gi memory, 15 pods  
**Allocated per replica:** 0.5 CPU, 512Mi memory  
**Total (2 replicas):** 1 CPU, 1Gi memory

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | Platform Team | Initial GoTrue configuration |
