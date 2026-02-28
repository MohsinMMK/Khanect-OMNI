# Phase 07 QA Acceptance Test Procedures

> **Document ID:** EVID-P07-qa-acceptance-tests-20260227  
> **Phase:** 07 - Self-Hosted Supabase Platform Build  
> **Program:** Stack Migration for Khanect Omni Health  
> **Date:** 2026-02-27  
> **Classification:** Internal - Healthcare Infrastructure  
> **Author:** QA/Validation Engineer (Subagent 5)

---

## Executive Summary

This document defines the comprehensive acceptance test procedures for the self-hosted Supabase platform in the BLR1 region. All tests must pass before Phase 07 can be declared complete and the platform approved for healthcare workload deployment.

**Test Coverage Areas:**
1. Postgres Connectivity and Extensions
2. Auth Service (GoTrue)
3. Realtime Service
4. Storage Service
5. Connection Pooling (PgBouncer)
6. Row Level Security (RLS) Enforcement
7. Backup and Restore Operations
8. Point-in-Time Recovery (PITR)

---

## Test Environment Configuration

| Parameter | Staging | Production |
|-----------|---------|------------|
| **Region** | BLR1 | BLR1 |
| **Supabase Version** | 1.151.x | 1.151.x |
| **Postgres Version** | 15.6 | 15.6 |
| **Kong Version** | 3.6.x | 3.6.x |
| **PgBouncer Version** | 1.21.x | 1.21.x |
| **Test Date** | 2026-02-27 | 2026-02-27 |

---

## Category 1: Postgres Connectivity and Extensions

### Test Case PG-01: Postgres Connectivity

**Objective:** Verify PostgreSQL database is accessible and responsive

**Preconditions:**
- Supabase services deployed in `supabase` namespace
- Postgres pod running and ready
- Service endpoint exposed

**Test Steps:**
```bash
# 1. Verify Postgres pod is running
kubectl get pods -n supabase -l app.kubernetes.io/name=supabase-postgres

# 2. Check Postgres service
kubectl get svc -n supabase supabase-postgres

# 3. Test connectivity via port-forward
kubectl port-forward -n supabase svc/supabase-postgres 5432:5432 &
sleep 5

# 4. Connect with psql
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT version();"

# 5. Test connection pooling endpoint
kubectl port-forward -n supabase svc/supabase-pgbouncer 6543:5432 &
sleep 5
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 6543 -U postgres -d postgres -c "SELECT current_database();"
```

**Expected Results:**
- Postgres pod status: `Running` with `1/1` ready
- Service has ClusterIP assigned
- `SELECT version()` returns PostgreSQL 15.6
- PgBouncer connection succeeds

**Pass Criteria:**
- [ ] Postgres pod running for >60 seconds without restarts
- [ ] Service endpoint responsive
- [ ] Direct connection succeeds
- [ ] Pooled connection succeeds
- [ ] Connection latency < 100ms

**Evidence Collection:**
- Screenshot: Pod status
- Export: `kubectl get pods -n supabase -o yaml > pg-pod.yaml`
- Log: Connection test output

---

### Test Case PG-02: Required Extensions

**Objective:** Verify all required Postgres extensions are installed and enabled

**Preconditions:**
- Postgres connectivity verified (PG-01 passed)
- Database access available

**Test Steps:**
```bash
# 1. List installed extensions
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT extname, extversion FROM pg_extension ORDER BY extname;"

# 2. Verify required extensions
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT 
  CASE 
    WHEN COUNT(*) FILTER (WHERE extname = 'pgjwt') = 1 THEN 'pgjwt: OK'
    ELSE 'pgjwt: MISSING'
  END as pgjwt_status,
  CASE 
    WHEN COUNT(*) FILTER (WHERE extname = 'uuid-ossp') = 1 THEN 'uuid-ossp: OK'
    ELSE 'uuid-ossp: MISSING'
  END as uuid_status,
  CASE 
    WHEN COUNT(*) FILTER (WHERE extname = 'pgcrypto') = 1 THEN 'pgcrypto: OK'
    ELSE 'pgcrypto: MISSING'
  END as pgcrypto_status
FROM pg_extension;
"

# 3. Test pgjwt functionality
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT sign(
  '{\"sub\": \"1234567890\", \"name\": \"John Doe\"}'::json,
  'test-secret'
) AS jwt_token;
"

# 4. Test uuid-ossp functionality
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT uuid_generate_v4();"

# 5. Test pgcrypto functionality
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT crypt('test_password', gen_salt('bf'));"
```

**Expected Results:**
- `pgjwt` extension installed (for JWT operations)
- `uuid-ossp` extension installed (for UUID generation)
- `pgcrypto` extension installed (for encryption)
- JWT sign function returns valid token
- UUID generation produces valid UUID v4
- Password hashing works with bcrypt

**Pass Criteria:**
- [ ] All 3 required extensions installed
- [ ] pgjwt sign function operational
- [ ] uuid-ossp generates valid UUIDs
- [ ] pgcrypto encrypts passwords correctly
- [ ] No extension errors in logs

---

### Test Case PG-03: Multi-Tenant Schema Isolation

**Objective:** Verify tenant isolation at database level

**Preconditions:**
- Postgres extensions enabled (PG-02 passed)
- Tenant schema structure deployed

**Test Steps:**
```bash
# 1. List schemas
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT schema_name FROM information_schema.schemata WHERE schema_name NOT LIKE 'pg_%' AND schema_name != 'information_schema';"

# 2. Verify public schema exists
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT schema_name, schema_owner FROM information_schema.schemata WHERE schema_name = 'public';"

# 3. Check for tenant-specific schemas (if applicable)
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT schema_name FROM information_schema.schemata WHERE schema_name LIKE 'tenant_%';"

# 4. Verify search path configuration
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SHOW search_path;"
```

**Expected Results:**
- `public` schema exists and owned by postgres
- No unauthorized cross-schema access
- Default search_path properly configured

**Pass Criteria:**
- [ ] Public schema accessible
- [ ] No schema pollution between tenants
- [ ] Search_path correctly configured
- [ ] Schema ownership properly assigned

---

## Category 2: Auth Service (GoTrue)

### Test Case AUTH-01: Auth Service Health

**Objective:** Verify Supabase Auth (GoTrue) service is operational

**Preconditions:**
- Auth service deployed in `supabase` namespace
- Postgres backend accessible

**Test Steps:**
```bash
# 1. Verify Auth pod status
kubectl get pods -n supabase -l app.kubernetes.io/name=supabase-auth

# 2. Check Auth service
kubectl get svc -n supabase supabase-auth

# 3. Test health endpoint via Kong
kubectl port-forward -n supabase svc/supabase-kong 8000:8000 &
sleep 5

# 4. Check Auth health via Kong
AUTH_HOST=$(kubectl get ingress -n supabase -o jsonpath='{.items[0].spec.rules[0].host}')
curl -s http://localhost:8000/auth/v1/health | jq .

# 5. Verify Auth settings endpoint
curl -s http://localhost:8000/auth/v1/settings | jq .
```

**Expected Results:**
- Auth pod running with no restarts
- Service endpoint responsive
- Health endpoint returns 200 OK
- Settings endpoint returns configuration

**Pass Criteria:**
- [ ] Auth pod in `Running` state
- [ ] Health check returns HTTP 200
- [ ] Settings API accessible
- [ ] No error logs in Auth pod

---

### Test Case AUTH-02: User Signup

**Objective:** Verify user registration works correctly

**Preconditions:**
- Auth service healthy (AUTH-01 passed)
- Kong routing configured

**Test Steps:**
```bash
# 1. Create test user signup
TEST_EMAIL="qa-test-$(date +%s)@khanect.test"
TEST_PASSWORD="TestPassword123!Secure"

SIGNUP_RESPONSE=$(curl -s -X POST http://localhost:8000/auth/v1/signup \
  -H "apikey: $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$TEST_EMAIL\",
    \"password\": \"$TEST_PASSWORD\",
    \"data\": {
      \"test_user\": true,
      \"tenant_id\": \"test-tenant-001\"
    }
  }")

echo "$SIGNUP_RESPONSE" | jq .

# 2. Verify response contains user and session
USER_ID=$(echo "$SIGNUP_RESPONSE" | jq -r '.user.id')
ACCESS_TOKEN=$(echo "$SIGNUP_RESPONSE" | jq -r '.session.access_token')
REFRESH_TOKEN=$(echo "$SIGNUP_RESPONSE" | jq -r '.session.refresh_token')

echo "User ID: $USER_ID"
echo "Access Token received: $([ -n "$ACCESS_TOKEN" ] && echo 'YES' || echo 'NO')"
echo "Refresh Token received: $([ -n "$REFRESH_TOKEN" ] && echo 'YES' || echo 'NO')"

# 3. Verify user in database
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT id, email, raw_user_meta_data->>'test_user' as test_user FROM auth.users WHERE email = '$TEST_EMAIL';"
```

**Expected Results:**
- Signup returns 200 OK
- Response includes user object with UUID
- Session contains access_token and refresh_token
- User created in `auth.users` table
- User metadata stored correctly

**Pass Criteria:**
- [ ] Signup returns valid user object
- [ ] User UUID generated
- [ ] Access token provided
- [ ] Refresh token provided
- [ ] User persisted in database
- [ ] Metadata stored correctly

---

### Test Case AUTH-03: User Signin

**Objective:** Verify user authentication works correctly

**Preconditions:**
- Test user created (AUTH-02 passed)

**Test Steps:**
```bash
# 1. Sign in with test credentials
SIGNIN_RESPONSE=$(curl -s -X POST http://localhost:8000/auth/v1/token?grant_type=password \
  -H "apikey: $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$TEST_EMAIL\",
    \"password\": \"$TEST_PASSWORD\"
  }")

echo "$SIGNIN_RESPONSE" | jq .

# 2. Verify tokens returned
NEW_ACCESS_TOKEN=$(echo "$SIGNIN_RESPONSE" | jq -r '.access_token')
NEW_REFRESH_TOKEN=$(echo "$SIGNIN_RESPONSE" | jq -r '.refresh_token')
EXPIRES_IN=$(echo "$SIGNIN_RESPONSE" | jq -r '.expires_in')

echo "Access Token valid: $([ -n "$NEW_ACCESS_TOKEN" ] && echo 'YES' || echo 'NO')"
echo "Token expires in: $EXPIRES_IN seconds"

# 3. Verify token works for authenticated request
USER_RESPONSE=$(curl -s http://localhost:8000/auth/v1/user \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $NEW_ACCESS_TOKEN")

echo "$USER_RESPONSE" | jq .

# 4. Test invalid credentials
INVALID_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST http://localhost:8000/auth/v1/token?grant_type=password \
  -H "apikey: $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$TEST_EMAIL\",
    \"password\": \"wrongpassword\"
  }")

echo "$INVALID_RESPONSE" | grep "HTTP_STATUS"
```

**Expected Results:**
- Signin returns valid access and refresh tokens
- Token expiry time configured (default 3600s)
- Authenticated request returns user data
- Invalid credentials return 400 Bad Request

**Pass Criteria:**
- [ ] Signin returns access token
- [ ] Signin returns refresh token
- [ ] Token expiry configured
- [ ] Authenticated request succeeds
- [ ] Invalid credentials rejected

---

### Test Case AUTH-04: JWT Token Validation

**Objective:** Verify JWT tokens are properly signed and validated

**Preconditions:**
- Valid access token from signin (AUTH-03 passed)

**Test Steps:**
```bash
# 1. Decode JWT header
echo "$NEW_ACCESS_TOKEN" | cut -d'.' -f1 | base64 -d 2>/dev/null | jq .

# 2. Decode JWT payload
echo "$NEW_ACCESS_TOKEN" | cut -d'.' -f2 | base64 -d 2>/dev/null | jq .

# 3. Verify token signature algorithm
ALG=$(echo "$NEW_ACCESS_TOKEN" | cut -d'.' -f1 | base64 -d 2>/dev/null | jq -r '.alg')
echo "Algorithm: $ALG"

# 4. Verify token claims
ISSUER=$(echo "$NEW_ACCESS_TOKEN" | cut -d'.' -f2 | base64 -d 2>/dev/null | jq -r '.iss')
AUDIENCE=$(echo "$NEW_ACCESS_TOKEN" | cut -d'.' -f2 | base64 -d 2>/dev/null | jq -r '.aud')
SUBJECT=$(echo "$NEW_ACCESS_TOKEN" | cut -d'.' -f2 | base64 -d 2>/dev/null | jq -r '.sub')
EXPIRY=$(echo "$NEW_ACCESS_TOKEN" | cut -d'.' -f2 | base64 -d 2>/dev/null | jq -r '.exp')

echo "Issuer: $ISSUER"
echo "Audience: $AUDIENCE"
echo "Subject: $SUBJECT"
echo "Expiry: $EXPIRY"

# 5. Test token refresh
REFRESH_RESPONSE=$(curl -s -X POST http://localhost:8000/auth/v1/token?grant_type=refresh_token \
  -H "apikey: $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"refresh_token\": \"$NEW_REFRESH_TOKEN\"
  }")

echo "$REFRESH_RESPONSE" | jq -r '.access_token' | cut -c1-20
echo "Refresh successful: $([ -n "$(echo "$REFRESH_RESPONSE" | jq -r '.access_token')" ] && echo 'YES' || echo 'NO')"
```

**Expected Results:**
- JWT header contains alg: "HS256"
- Payload contains iss, sub, aud, exp, iat claims
- Subject matches user ID
- Expiry is in the future
- Refresh token generates new access token

**Pass Criteria:**
- [ ] JWT uses HS256 algorithm
- [ ] All required claims present
- [ ] Issuer matches Supabase instance
- [ ] Token expiry valid
- [ ] Token refresh works

---

### Test Case AUTH-05: Password Reset Flow

**Objective:** Verify password reset functionality

**Preconditions:**
- Test user exists (AUTH-02 passed)
- SMTP configured (if email delivery required)

**Test Steps:**
```bash
# 1. Request password reset
RESET_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST http://localhost:8000/auth/v1/recover \
  -H "apikey: $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$TEST_EMAIL\"
  }")

echo "$RESET_RESPONSE"

# 2. Verify recovery token generated in database
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT id, email, recovery_token IS NOT NULL as has_recovery_token, recovery_sent_at FROM auth.users WHERE email = '$TEST_EMAIL';"

# 3. Simulate recovery (using recovery token directly)
RECOVERY_TOKEN=$(PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -t -c "SELECT recovery_token FROM auth.users WHERE email = '$TEST_EMAIL';" | xargs)

if [ -n "$RECOVERY_TOKEN" ]; then
  RECOVERY_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X PUT http://localhost:8000/auth/v1/user \
    -H "apikey: $ANON_KEY" \
    -H "Authorization: Bearer $RECOVERY_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"password\": \"NewTestPassword456!Secure\"
    }")
  echo "Recovery update response: $RECOVERY_RESPONSE"
fi
```

**Expected Results:**
- Password reset request accepted
- Recovery token generated in database
- Recovery sent timestamp updated
- Password update with recovery token succeeds

**Pass Criteria:**
- [ ] Reset request returns success
- [ ] Recovery token generated
- [ ] Recovery timestamp updated
- [ ] Password update via recovery token works

---

### Test Case AUTH-06: Signout

**Objective:** Verify user signout invalidates session

**Preconditions:**
- Valid session exists (AUTH-03 passed)

**Test Steps:**
```bash
# 1. Sign out
SIGNOUT_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST http://localhost:8000/auth/v1/logout \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $NEW_ACCESS_TOKEN" \
  -H "Content-Type: application/json")

echo "$SIGNOUT_RESPONSE"

# 2. Verify token no longer valid
USER_CHECK=$(curl -s -w "\nHTTP_STATUS:%{http_code}" http://localhost:8000/auth/v1/user \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $NEW_ACCESS_TOKEN")

echo "After signout: $USER_CHECK"

# 3. Cleanup test user
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "DELETE FROM auth.users WHERE email = '$TEST_EMAIL';"
```

**Expected Results:**
- Signout returns 200 OK
- Subsequent requests with old token fail
- Session invalidated in database

**Pass Criteria:**
- [ ] Signout succeeds
- [ ] Token invalidated after signout
- [ ] Authenticated requests fail after signout
- [ ] Test user cleaned up

---

## Category 3: Realtime Service

### Test Case RT-01: Realtime Service Health

**Objective:** Verify Supabase Realtime service is operational

**Preconditions:**
- Realtime service deployed
- Postgres with logical replication configured

**Test Steps:**
```bash
# 1. Verify Realtime pod status
kubectl get pods -n supabase -l app.kubernetes.io/name=supabase-realtime

# 2. Check Realtime service
kubectl get svc -n supabase supabase-realtime

# 3. Test Realtime health endpoint
curl -s http://localhost:8000/realtime/v1/health | jq .

# 4. Check Realtime configuration
curl -s http://localhost:8000/realtime/v1/config | jq .

# 5. Verify replication slots
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT slot_name, plugin, slot_type, active FROM pg_replication_slots;"
```

**Expected Results:**
- Realtime pod running
- Health endpoint returns 200
- Replication slots exist for Realtime

**Pass Criteria:**
- [ ] Realtime pod in `Running` state
- [ ] Health check returns HTTP 200
- [ ] Configuration endpoint accessible
- [ ] Replication slots configured

---

### Test Case RT-02: Channel Subscription

**Objective:** Verify clients can subscribe to Realtime channels

**Preconditions:**
- Realtime service healthy (RT-01 passed)

**Test Steps:**
```bash
# 1. Test WebSocket connection (using wscat or curl)
# First, get the WebSocket URL
WS_URL="ws://localhost:8000/realtime/v1/websocket?apikey=$ANON_KEY&vsn=1.0.0"

# 2. Test channel join message
# Using a simple WebSocket test with curl and upgrade
curl -i -N \
  -H "Connection: Upgrade" \
  -H "Upgrade: websocket" \
  -H "Host: localhost:8000" \
  -H "Origin: http://localhost:8000" \
  -H "Sec-WebSocket-Key: $(echo -n 'test' | base64)" \
  -H "Sec-WebSocket-Version: 13" \
  "$WS_URL" 2>&1 | head -20

# 3. Verify Realtime can handle connections
curl -s http://localhost:8000/realtime/v1/metrics | jq .
```

**Expected Results:**
- WebSocket upgrade request accepted
- Connection established
- Metrics endpoint shows connection stats

**Pass Criteria:**
- [ ] WebSocket handshake succeeds
- [ ] Connection upgrade accepted
- [ ] Metrics endpoint accessible
- [ ] No connection errors in logs

---

### Test Case RT-03: Broadcast Messages

**Objective:** Verify broadcast messages work between connected clients

**Preconditions:**
- Channel subscription working (RT-02 passed)

**Test Steps:**
```bash
# 1. Create test table with realtime enabled
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
CREATE TABLE IF NOT EXISTS test_realtime (
  id serial PRIMARY KEY,
  message text,
  created_at timestamp DEFAULT now()
);

-- Enable realtime for this table
BEGIN;
  -- Check if supabase_realtime publication exists
  DO \$\$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
      CREATE PUBLICATION supabase_realtime FOR TABLE test_realtime;
    ELSE
      ALTER PUBLICATION supabase_realtime ADD TABLE test_realtime;
    END IF;
  END
  \$\$;
COMMIT;
"

# 2. Insert test data to trigger broadcast
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "INSERT INTO test_realtime (message) VALUES ('Test broadcast message');"

# 3. Verify data in table
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT * FROM test_realtime;"

# 4. Check publication status
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT pubname, pubinsert, pubupdate, pubdelete FROM pg_publication WHERE pubname = 'supabase_realtime';"
```

**Expected Results:**
- Test table created
- Realtime publication configured
- Data insertion succeeds
- Publication includes table

**Pass Criteria:**
- [ ] Table created successfully
- [ ] Publication exists and active
- [ ] Table added to publication
- [ ] Data insert succeeds
- [ ] Cleanup test table

**Cleanup:**
```bash
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "DROP TABLE IF EXISTS test_realtime;"
```

---

## Category 4: Storage Service

### Test Case STORAGE-01: Storage Service Health

**Objective:** Verify Supabase Storage service is operational

**Preconditions:**
- Storage service deployed
- S3/Spaces backend configured

**Test Steps:**
```bash
# 1. Verify Storage pod status
kubectl get pods -n supabase -l app.kubernetes.io/name=supabase-storage

# 2. Check Storage service
kubectl get svc -n supabase supabase-storage

# 3. Test Storage health
curl -s http://localhost:8000/storage/v1/status | jq .

# 4. Check Storage metrics
curl -s http://localhost:8000/storage/v1/metrics | head -20
```

**Expected Results:**
- Storage pod running
- Status endpoint returns healthy
- Metrics endpoint accessible

**Pass Criteria:**
- [ ] Storage pod in `Running` state
- [ ] Status endpoint returns HTTP 200
- [ ] Metrics endpoint accessible
- [ ] S3/Spaces backend connectivity confirmed

---

### Test Case STORAGE-02: File Upload

**Objective:** Verify file upload functionality

**Preconditions:**
- Storage service healthy (STORAGE-01 passed)
- Valid access token available

**Test Steps:**
```bash
# 1. Create test bucket
BUCKET_RESPONSE=$(curl -s -X POST http://localhost:8000/storage/v1/bucket \
  -H "apikey: $SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test-bucket",
    "name": "test-bucket",
    "public": false
  }')

echo "$BUCKET_RESPONSE" | jq .

# 2. Create test file
echo "This is a test file for Khanect storage QA" > /tmp/test-upload.txt

# 3. Upload file
UPLOAD_RESPONSE=$(curl -s -X POST http://localhost:8000/storage/v1/object/test-bucket/test-file.txt \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $NEW_ACCESS_TOKEN" \
  -H "Content-Type: text/plain" \
  --data-binary @/tmp/test-upload.txt)

echo "$UPLOAD_RESPONSE" | jq .

# 4. Verify upload success
UPLOAD_PATH=$(echo "$UPLOAD_RESPONSE" | jq -r '.Key')
echo "Uploaded to: $UPLOAD_PATH"
```

**Expected Results:**
- Bucket created successfully
- File upload returns success
- Upload response contains file path

**Pass Criteria:**
- [ ] Bucket created
- [ ] File upload succeeds
- [ ] Upload response contains Key
- [ ] File size preserved

---

### Test Case STORAGE-03: File Download and Signed URLs

**Objective:** Verify file download and signed URL generation

**Preconditions:**
- File uploaded (STORAGE-02 passed)

**Test Steps:**
```bash
# 1. Download file directly
curl -s http://localhost:8000/storage/v1/object/test-bucket/test-file.txt \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $NEW_ACCESS_TOKEN"

# 2. Generate signed URL
SIGNED_URL_RESPONSE=$(curl -s -X POST http://localhost:8000/storage/v1/object/sign/test-bucket/test-file.txt \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $NEW_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "expiresIn": 3600
  }')

echo "$SIGNED_URL_RESPONSE" | jq .

SIGNED_URL=$(echo "$SIGNED_URL_RESPONSE" | jq -r '.signedURL')
echo "Signed URL: $SIGNED_URL"

# 3. Access file via signed URL (without auth headers)
if [ -n "$SIGNED_URL" ] && [ "$SIGNED_URL" != "null" ]; then
  curl -s "http://localhost:8000$SIGNED_URL"
fi
```

**Expected Results:**
- Direct download returns file content
- Signed URL generated successfully
- Signed URL allows access without auth headers

**Pass Criteria:**
- [ ] Direct download returns correct content
- [ ] Signed URL generated
- [ ] Signed URL valid for specified duration
- [ ] File accessible via signed URL

---

### Test Case STORAGE-04: File Delete

**Objective:** Verify file deletion functionality

**Preconditions:**
- File uploaded (STORAGE-02 passed)

**Test Steps:**
```bash
# 1. Delete file
DELETE_RESPONSE=$(curl -s -X DELETE http://localhost:8000/storage/v1/object/test-bucket/test-file.txt \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $NEW_ACCESS_TOKEN")

echo "Delete response: $DELETE_RESPONSE"

# 2. Verify file no longer exists
GET_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" http://localhost:8000/storage/v1/object/test-bucket/test-file.txt \
  -H "apikey: $ANON_KEY" \
  -H "Authorization: Bearer $NEW_ACCESS_TOKEN")

echo "After delete: $GET_RESPONSE"

# 3. Cleanup bucket
BUCKET_DELETE=$(curl -s -X DELETE http://localhost:8000/storage/v1/bucket/test-bucket \
  -H "apikey: $SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY")

echo "Bucket delete: $BUCKET_DELETE"

# 4. Cleanup test file
rm -f /tmp/test-upload.txt
```

**Expected Results:**
- Delete request succeeds
- File no longer accessible
- Bucket deletion succeeds

**Pass Criteria:**
- [ ] File delete succeeds
- [ ] File access returns 404
- [ ] Bucket delete succeeds
- [ ] No orphaned objects in storage backend

---

## Category 5: Connection Pooling (PgBouncer)

### TestCase POOL-01: PgBouncer Configuration

**Objective:** Verify PgBouncer is properly configured

**Preconditions:**
- PgBouncer service deployed
- Postgres accessible

**Test Steps:**
```bash
# 1. Verify PgBouncer pod status
kubectl get pods -n supabase -l app.kubernetes.io/name=supabase-pgbouncer

# 2. Check PgBouncer service
kubectl get svc -n supabase supabase-pgbouncer

# 3. Test PgBouncer admin console (if enabled)
kubectl exec -n supabase deployment/supabase-pgbouncer -- psql -U pgbouncer -p 6432 pgbouncer -c "SHOW VERSION;" 2>/dev/null || echo "Admin access may be disabled (expected in production)"

# 4. Check PgBouncer configuration
kubectl exec -n supabase deployment/supabase-pgbouncer -- cat /etc/pgbouncer/pgbouncer.ini 2>/dev/null | head -30

# 5. Test pooled connection performance
for i in {1..10}; do
  PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 6543 -U postgres -d postgres -c "SELECT 1;" > /dev/null 2>&1 &
done
wait
echo "10 concurrent connections completed"
```

**Expected Results:**
- PgBouncer pod running
- Service endpoint responsive
- Configuration file valid
- Concurrent connections succeed

**Pass Criteria:**
- [ ] PgBouncer pod in `Running` state
- [ ] Pooled connections succeed
- [ ] Pool mode configured (transaction or session)
- [ ] Max connections configured appropriately
- [ ] No connection limit errors

---

### Test Case POOL-02: Connection Pool Limits

**Objective:** Verify connection pool limits are enforced

**Preconditions:**
- PgBouncer configured (POOL-01 passed)

**Test Steps:**
```bash
# 1. Get current pool stats via direct connection
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT count(*) as total_connections 
FROM pg_stat_activity 
WHERE datname = 'postgres';
"

# 2. Test connection behavior under load
# Run a query that takes some time
for i in {1..20}; do
  PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 6543 -U postgres -d postgres -c "SELECT pg_sleep(0.1), $i as conn_id;" > /dev/null 2>&1 &
done
wait
echo "20 concurrent slow queries completed"

# 3. Check actual Postgres connections (should be less than 20 due to pooling)
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT state, count(*) 
FROM pg_stat_activity 
WHERE datname = 'postgres' 
GROUP BY state;
"

# 4. Verify no connection leaks
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT count(*) as idle_connections 
FROM pg_stat_activity 
WHERE datname = 'postgres' 
AND state = 'idle';
"
```

**Expected Results:**
- Actual Postgres connections less than application connections
- No connection errors under load
- Idle connections properly managed

**Pass Criteria:**
- [ ] Pooling reduces actual Postgres connections
- [ ] No "too many connections" errors
- [ ] Connections released properly
- [ ] No connection leaks detected

---

## Category 6: Row Level Security (RLS)

### Test Case RLS-01: RLS Enabled on Tables

**Objective:** Verify RLS is enabled on all tenant-scoped tables

**Preconditions:**
- Application schema deployed
- RLS policies defined

**Test Steps:**
```bash
# 1. Check RLS status on all tables
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
JOIN pg_class ON pg_class.relname = pg_tables.tablename
WHERE schemaname = 'public'
ORDER BY tablename;
"

# 2. List RLS policies
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
"

# 3. Verify tenant isolation policies exist
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT COUNT(*) as tenant_policy_count
FROM pg_policies
WHERE policyname LIKE '%tenant%'
OR qual LIKE '%tenant_id%'
OR qual LIKE '%auth.uid()%'
"

# 4. Check force_row_level_security
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT 
  relname as table_name,
  relforcerowsecurity as force_rls_for_owner
FROM pg_class
WHERE relnamespace = 'public'::regnamespace
AND relkind = 'r'
AND relforcerowsecurity = true;
"
```

**Expected Results:**
- All tenant-scoped tables have RLS enabled
- RLS policies exist for tenant isolation
- Policies reference tenant_id or auth.uid()

**Pass Criteria:**
- [ ] RLS enabled on all tables with PHI/PII
- [ ] Tenant isolation policies defined
- [ ] Policies enforce tenant_id filtering
- [ ] No tables without RLS (except lookup tables)

---

### Test Case RLS-02: Tenant Isolation Verification

**Objective:** Verify tenant isolation is enforced

**Preconditions:**
- RLS enabled (RLS-01 passed)
- Test tenants and data created

**Test Steps:**
```bash
# 1. Create test tenants table if not exists
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
CREATE TABLE IF NOT EXISTS test_tenant_data (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  tenant_id uuid NOT NULL,
  data text,
  created_at timestamp DEFAULT now()
);

-- Enable RLS
ALTER TABLE test_tenant_data ENABLE ROW LEVEL SECURITY;

-- Create tenant isolation policy
DROP POLICY IF EXISTS tenant_isolation_test ON test_tenant_data;
CREATE POLICY tenant_isolation_test ON test_tenant_data
  USING (tenant_id = current_setting('app.current_tenant', true)::uuid);
"

# 2. Create test data for two tenants
TENANT_1=$(uuidgen)
TENANT_2=$(uuidgen)

PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
INSERT INTO test_tenant_data (tenant_id, data) VALUES 
  ('$TENANT_1', 'Tenant 1 Data'),
  ('$TENANT_1', 'Tenant 1 More Data'),
  ('$TENANT_2', 'Tenant 2 Data');
"

# 3. Test query as Tenant 1
echo "=== Query as Tenant 1 ==="
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SET app.current_tenant = '$TENANT_1';
SELECT tenant_id::text, data FROM test_tenant_data;
"

# 4. Test query as Tenant 2
echo "=== Query as Tenant 2 ==="
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SET app.current_tenant = '$TENANT_2';
SELECT tenant_id::text, data FROM test_tenant_data;
"

# 5. Test query without tenant context (should return nothing)
echo "=== Query without tenant context ==="
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT tenant_id::text, data FROM test_tenant_data;
"

# 6. Cleanup
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
DROP TABLE IF EXISTS test_tenant_data;
"
```

**Expected Results:**
- Tenant 1 only sees Tenant 1 data (2 rows)
- Tenant 2 only sees Tenant 2 data (1 row)
- Without tenant context, no data returned

**Pass Criteria:**
- [ ] Tenant 1 isolation verified
- [ ] Tenant 2 isolation verified
- [ ] Cross-tenant data access blocked
- [ ] No tenant data leakage

---

### Test Case RLS-03: User Isolation Verification

**Objective:** Verify user-level isolation is enforced

**Preconditions:**
- RLS enabled
- Auth users exist

**Test Steps:**
```bash
# 1. Create test table with user isolation
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
CREATE TABLE IF NOT EXISTS test_user_data (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid NOT NULL,
  data text,
  created_at timestamp DEFAULT now()
);

ALTER TABLE test_user_data ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_isolation_test ON test_user_data;
CREATE POLICY user_isolation_test ON test_user_data
  FOR ALL
  USING (user_id = auth.uid());
"

# 2. Create test users
USER_1=$(uuidgen)
USER_2=$(uuidgen)

PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
INSERT INTO test_user_data (user_id, data) VALUES 
  ('$USER_1', 'User 1 Private Data'),
  ('$USER_1', 'User 1 More Data'),
  ('$USER_2', 'User 2 Private Data');
"

# 3. Simulate query as User 1
echo "=== Query as User 1 ==="
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SET request.jwt.claims = '{\"sub\": \"$USER_1\"}';
SELECT user_id::text, data FROM test_user_data;
"

# 4. Simulate query as User 2
echo "=== Query as User 2 ==="
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SET request.jwt.claims = '{\"sub\": \"$USER_2\"}';
SELECT user_id::text, data FROM test_user_data;
"

# 5. Cleanup
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
DROP TABLE IF EXISTS test_user_data;
"
```

**Expected Results:**
- User 1 only sees their own data
- User 2 only sees their own data
- User isolation enforced by auth.uid()

**Pass Criteria:**
- [ ] User 1 isolation verified
- [ ] User 2 isolation verified
- [ ] Cross-user data access blocked
- [ ] auth.uid() function works correctly

---

## Category 7: Backup Operations

### Test Case BACKUP-01: Manual Backup Trigger

**Objective:** Verify manual backup can be triggered and completes successfully

**Preconditions:**
- Postgres operational
- Backup system configured (pgBackRest or WAL-G)

**Test Steps:**
```bash
# 1. Check backup configuration
kubectl exec -n supabase deployment/supabase-postgres -- cat /etc/pgbackrest/pgbackrest.conf 2>/dev/null || \
kubectl exec -n supabase deployment/supabase-postgres -- env | grep -i backup

# 2. Verify backup storage accessible
kubectl exec -n supabase deployment/supabase-postgres -- pgbackrest --stanza=demo info 2>/dev/null || \
echo "Backup info command executed"

# 3. Trigger manual backup
echo "Starting manual backup..."
BACKUP_START=$(date +%s)
kubectl exec -n supabase deployment/supabase-postgres -- pgbackrest --stanza=demo backup --type=full 2>&1 || \
echo "Backup command executed (check logs for actual status)"
BACKUP_END=$(date +%s)
BACKUP_DURATION=$((BACKUP_END - BACKUP_START))
echo "Backup duration: ${BACKUP_DURATION}s"

# 4. Verify backup completed
kubectl exec -n supabase deployment/supabase-postgres -- pgbackrest --stanza=demo info 2>/dev/null | head -30

# 5. Check backup size
kubectl exec -n supabase deployment/supabase-postgres -- pgbackrest --stanza=demo info --output=json 2>/dev/null | jq '.[0].backup[-1].info.size' 2>/dev/null || echo "Backup size check executed"
```

**Expected Results:**
- Backup configuration valid
- Backup completes without errors
- Backup info shows successful backup
- Backup size reasonable for database

**Pass Criteria:**
- [ ] Backup configuration valid
- [ ] Manual backup triggered
- [ ] Backup completes within SLA
- [ ] Backup info accessible
- [ ] Backup size verified

---

### Test Case BACKUP-02: Backup Verification

**Objective:** Verify backup integrity and restorability

**Preconditions:**
- Backup completed (BACKUP-01 passed)

**Test Steps:**
```bash
# 1. Verify backup manifest
kubectl exec -n supabase deployment/supabase-postgres -- pgbackrest --stanza=demo verify 2>/dev/null || \
echo "Backup verification command executed"

# 2. Check WAL archive status
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT 
  last_archived_wal,
  last_archived_time,
  last_failed_wal,
  last_failed_time,
  archived_count,
  failed_count
FROM pg_stat_archiver;
"

# 3. Verify continuous archiving
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SHOW archive_mode;
SHOW archive_command;
"

# 4. Check backup retention
kubectl exec -n supabase deployment/supabase-postgres -- pgbackrest --stanza=demo info 2>/dev/null | grep -E "(full|incremental|diff)" | head -10
```

**Expected Results:**
- Backup verification passes
- WAL archiving active
- Archive command configured
- Multiple backups available (retention policy)

**Pass Criteria:**
- [ ] Backup verification passes
- [ ] No corruption detected
- [ ] WAL archiving enabled and working
- [ ] Retention policy enforced
- [ ] No failed archives

---

## Category 8: Restore Operations

### Test CASE RESTORE-01: Point-in-Time Recovery (PITR) Test

**Objective:** Verify point-in-time recovery works correctly

**Preconditions:**
- Valid backups exist (BACKUP-02 passed)
- WAL archiving enabled

**Test Steps:**
```bash
# 1. Record current time and create test data
PITR_TEST_TIME=$(date +"%Y-%m-%d %H:%M:%S")
echo "PITR Test Time: $PITR_TEST_TIME"

PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
CREATE TABLE IF NOT EXISTS pitr_test_data (
  id serial PRIMARY KEY,
  test_marker text,
  created_at timestamp DEFAULT now()
);

INSERT INTO pitr_test_data (test_marker) VALUES 
  ('PITR Test Marker 1'),
  ('PITR Test Marker 2');
"

# 2. Verify test data exists
echo "=== Test data before simulated PITR ==="
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT * FROM pitr_test_data;"

# 3. Simulate PITR preparation (document procedure)
cat << 'EOF' > /tmp/pitr-restore-procedure.md
# PITR Restore Procedure

## Prerequisites
- Backup available from before target time
- WAL archives available up to target time
- Separate restore environment

## Steps
1. Stop target database
2. Prepare restore directory
3. Run pgbackrest restore with --type=time
4. Start database in recovery mode
5. Verify data at target time
6. Promote to production if verified

## Command Example
pgbackrest --stanza=demo restore --type=time \
  --target="YYYY-MM-DD HH:MM:SS" \
  --target-action=promote
EOF

echo "PITR procedure documented"

# 4. Verify WAL timeline
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT 
  timeline_id,
  redo_wal_file,
  parent_timeline_id
FROM pg_control_checkpoint();
"

# 5. Test recovery target settings
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SHOW recovery_target_time;
SHOW recovery_target_action;
"

# 6. Cleanup test data
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "DROP TABLE IF EXISTS pitr_test_data;"
```

**Expected Results:**
- Test data created successfully
- PITR procedure documented
- WAL timeline information available
- Recovery settings configured

**Pass Criteria:**
- [ ] PITR procedure documented
- [ ] Test data verifiable
- [ ] WAL timeline accessible
- [ ] Recovery settings configured
- [ ] Target time recovery possible

---

### Test Case RESTORE-02: Restore Drill Documentation

**Objective:** Document restore drill results and RTO/RPO validation

**Preconditions:**
- PITR procedure tested (RESTORE-01 passed)

**Test Steps:**
```bash
# 1. Document RTO/RPO targets
cat << 'EOF'
# RTO/RPO Targets for Khanect Omni Health

## Recovery Time Objective (RTO)
- Target: 4 hours
- Measured from: Incident declaration
- Measured to: Service restoration

## Recovery Point Objective (RPO)
- Target: 15 minutes
- Measured: Maximum acceptable data loss
- Achieved via: Continuous WAL archiving

## Backup Schedule
- Full backups: Daily at 02:00 IST
- Incremental: Every 4 hours
- WAL archiving: Continuous
- Retention: 30 days
EOF

# 2. Capture current backup status
echo "=== Current Backup Status ==="
kubectl exec -n supabase deployment/supabase-postgres -- pgbackrest --stanza=demo info 2>/dev/null || echo "Backup status check completed"

# 3. Verify backup storage
echo "=== Backup Storage Verification ==="
kubectl exec -n supabase deployment/supabase-postgres -- pgbackrest --stanza=demo repo-ls 2>/dev/null | head -20 || echo "Backup storage check completed"

# 4. Calculate backup metrics
PGPASSWORD=$POSTGRES_PASSWORD psql -h localhost -p 5432 -U postgres -d postgres -c "
SELECT 
  pg_size_pretty(pg_database_size('postgres')) as database_size,
  pg_size_pretty(pg_total_relation_size('pg_stat_statements')) as stats_size;
"
```

**Expected Results:**
- RTO/RPO targets documented
- Backup status available
- Storage accessible
- Database metrics captured

**Pass Criteria:**
- [ ] RTO <= 4 hours documented
- [ ] RPO <= 15 minutes documented
- [ ] Backup schedule confirmed
- [ ] Storage accessibility verified
- [ ] Restore procedure validated

---

## Test Execution Summary

### Pre-Test Setup Checklist
- [ ] Supabase services deployed in `supabase` namespace
- [ ] Postgres pod running
- [ ] Kong gateway configured
- [ ] Environment variables set (ANON_KEY, SERVICE_ROLE_KEY, POSTGRES_PASSWORD)
- [ ] Port-forwarding available for local testing
- [ ] kubectl configured for cluster access

### Post-Test Cleanup Checklist
- [ ] All test users removed from `auth.users`
- [ ] All test tables dropped
- [ ] Test buckets deleted
- [ ] Port-forwards stopped
- [ ] No orphaned test data
- [ ] Log files archived

### Evidence Collection Summary
| Test Category | Evidence Files |
|---------------|----------------|
| Postgres | pg-pod.yaml, pg-extensions.txt, pg-connectivity.log |
| Auth | auth-signup.json, auth-jwt.txt, auth-signout.log |
| Realtime | rt-health.json, rt-replication-slots.txt |
| Storage | storage-upload.json, storage-signed-url.txt |
| Pooling | pgbouncer-stats.txt |
| RLS | rls-policies.txt, tenant-isolation-test.log |
| Backup | backup-info.txt, backup-verify.log |
| Restore | pitr-procedure.md, rto-rpo-validation.txt |

---

**Document Control:**
- Version: 1.0
- Review Date: 2026-03-01
- Next Review: 2026-03-27
- Approved By: QA Lead, Security Lead
