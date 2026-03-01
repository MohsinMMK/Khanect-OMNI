# Supabase Storage Configuration

**Phase:** 07 - Self-Hosted Supabase Platform Build  
**Project:** Khanect Omni Health (Hospital Management SaaS)  
**Target:** BLR1 DOKS Cluster (Namespace: supabase)  
**Date:** 2026-02-27  
**Document ID:** EVID-P07-supabase-storage-config-20260227

---

## 1. Overview

Supabase Storage provides S3-compatible object storage for healthcare files including medical images, documents, and patient records. This configuration uses DigitalOcean Spaces as the backend with HIPAA-compliant security settings.

---

## 2. Storage Service Configuration

### 2.1 Core Settings

| Setting | Value | Description |
|---------|-------|-------------|
| `STORAGE_BACKEND` | s3 | Use S3-compatible storage |
| `FILE_STORAGE_BACKEND_PATH` | /var/lib/storage | Local cache path |
| `FILE_SIZE_LIMIT` | 52428800 | Max file size: 50MB |

### 2.2 API Keys

| Setting | Value | Description |
|---------|-------|-------------|
| `ANON_KEY` | ${ANON_KEY} | Anonymous access key |
| `SERVICE_KEY` | ${SERVICE_ROLE_KEY} | Service role access |
| `TENANT_ID` | khanect | Storage tenant |
| `REGION` | blr1 | Storage region |

### 2.3 PostgREST Integration

| Setting | Value | Description |
|---------|-------|-------------|
| `POSTGREST_URL` | http://supabase-rest:3000 | PostgREST endpoint |
| `PGRST_JWT_SECRET` | ${JWT_SECRET} | JWT verification |

---

## 3. S3-Compatible Backend (DigitalOcean Spaces)

### 3.1 DigitalOcean Spaces Configuration

| Setting | Value | Description |
|---------|-------|-------------|
| `STORAGE_S3_BUCKET` | khanect-healthcare-storage | Spaces bucket name |
| `STORAGE_S3_ENDPOINT` | https://blr1.digitaloceanspaces.com | Spaces endpoint |
| `STORAGE_S3_REGION` | blr1 | Spaces region |
| `STORAGE_S3_FORCE_PATH_STYLE` | false | Use virtual-hosted style |

### 3.2 Credentials

| Setting | Value | Description |
|---------|-------|-------------|
| `STORAGE_S3_ACCESS_KEY_ID` | ${SPACES_ACCESS_KEY_ID} | Spaces access key |
| `STORAGE_S3_SECRET_ACCESS_KEY` | ${SPACES_SECRET_ACCESS_KEY} | Spaces secret key |

### 3.3 Spaces Bucket Configuration

```bash
# Create Spaces bucket
s3cmd mb s3://khanect-healthcare-storage \
    --host=blr1.digitaloceanspaces.com \
    --host-bucket='%(bucket)s.blr1.digitaloceanspaces.com'

# Enable versioning (HIPAA requirement)
s3cmd setversioning s3://khanect-healthcare-storage Enabled \
    --host=blr1.digitaloceanspaces.com

# Set lifecycle policy for old versions
s3cmd expire s3://khanect-healthcare-storage \
    --expiry-days=2555 \
    --expiry-prefix='' \
    --host=blr1.digitaloceanspaces.com
```

### 3.4 CORS Configuration

```json
{
    "CORSRules": [
        {
            "AllowedHeaders": [
                "authorization",
                "x-client-info",
                "apikey",
                "content-type",
                "x-request-id"
            ],
            "AllowedMethods": [
                "GET",
                "PUT",
                "POST",
                "DELETE",
                "HEAD"
            ],
            "AllowedOrigins": [
                "https://khanect.io",
                "https://app.khanect.io",
                "https://patient.khanect.io",
                "https://staff.khanect.io"
            ],
            "ExposeHeaders": [
                "etag",
                "x-amz-meta-owner"
            ],
            "MaxAgeSeconds": 3000
        }
    ]
}
```

---

## 4. Bucket Policies

### 4.1 Bucket Structure

```
khanect-healthcare-storage/
├── avatars/              # User profile pictures
├── documents/            # Patient documents
│   ├── prescriptions/
│   ├── lab-reports/
│   └── discharge-summary/
├── images/               # Medical images
│   ├── x-rays/
│   ├── mri/
│   └── ultrasound/
├── exports/              # Data exports
└── temp/                 # Temporary uploads
```

### 4.2 Bucket Creation SQL

```sql
-- Create buckets via Supabase Storage API
-- These are stored in the storage.buckets table

-- Avatars bucket (public read)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars',
    'avatars',
    true,
    2097152,  -- 2MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- Documents bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'documents',
    'documents',
    false,
    52428800,  -- 50MB limit
    ARRAY[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
        'image/dicom',
        'application/dicom'
    ]
);

-- Medical images bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'images',
    'images',
    false,
    52428800,  -- 50MB limit
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/dicom',
        'application/dicom',
        'image/tiff'
    ]
);

-- Exports bucket (private, admin only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'exports',
    'exports',
    false,
    104857600,  -- 100MB limit
    ARRAY[
        'application/zip',
        'application/x-zip-compressed',
        'text/csv',
        'application/json'
    ]
);

-- Temp bucket (auto-cleanup)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'temp',
    'temp',
    false,
    52428800,
    ARRAY['*/*']
);
```

---

## 5. RLS Policies for Storage Objects

### 5.1 Enable RLS

```sql
-- Enable RLS on storage tables
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;
```

### 5.2 Avatar Policies (Public Read, Authenticated Write)

```sql
-- Anyone can read avatars
CREATE POLICY "Avatar public read" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

-- Users can only upload their own avatar
CREATE POLICY "Avatar owner upload" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'avatars'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Users can only update their own avatar
CREATE POLICY "Avatar owner update" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'avatars'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Users can only delete their own avatar
CREATE POLICY "Avatar owner delete" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'avatars'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );
```

### 5.3 Document Policies (Tenant Isolation)

```sql
-- Documents are tenant-isolated
CREATE POLICY "Documents tenant read" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'documents'
        AND EXISTS (
            SELECT 1 FROM public.patients p
            JOIN public.tenants t ON p.tenant_id = t.id
            WHERE p.user_id = auth.uid()
            AND t.id::text = (storage.foldername(name))[1]
        )
    );

-- Providers can read their tenant's documents
CREATE POLICY "Documents provider read" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'documents'
        AND EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND tenant_id::text = (storage.foldername(name))[1]
        )
    );

-- Admins can read all documents in their tenant
CREATE POLICY "Documents admin read" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'documents'
        AND EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND role IN ('admin', 'super_admin')
            AND tenant_id::text = (storage.foldername(name))[1]
        )
    );

-- Authenticated users can upload documents to their tenant
CREATE POLICY "Documents tenant upload" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'documents'
        AND EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND tenant_id::text = (storage.foldername(name))[1]
        )
    );

-- Only owners can delete documents
CREATE POLICY "Documents owner delete" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'documents'
        AND owner = auth.uid()::text
    );
```

### 5.4 Medical Images Policies

```sql
-- Medical images - strict access control
CREATE POLICY "Images patient read" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'images'
        AND EXISTS (
            SELECT 1 FROM public.patients
            WHERE user_id = auth.uid()
            AND id::text = (storage.foldername(name))[2]  -- patient_id
        )
    );

CREATE POLICY "Images provider read" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'images'
        AND EXISTS (
            SELECT 1 FROM public.appointments a
            JOIN public.profiles p ON p.id = a.provider_id
            WHERE p.id = auth.uid()
            AND a.patient_id::text = (storage.foldername(name))[2]
        )
    );

CREATE POLICY "Images admin read" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'images'
        AND EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND role IN ('admin', 'super_admin')
            AND tenant_id::text = (storage.foldername(name))[1]
        )
    );

-- Only providers can upload medical images
CREATE POLICY "Images provider upload" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'images'
        AND EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND role IN ('provider', 'admin', 'super_admin')
            AND tenant_id::text = (storage.foldername(name))[1]
        )
    );
```

### 5.5 Exports Policies (Admin Only)

```sql
-- Exports bucket - admin only
CREATE POLICY "Exports admin only" ON storage.objects
    FOR ALL USING (
        bucket_id = 'exports'
        AND EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND role = 'super_admin'
        )
    );
```

### 5.6 Temp Bucket Policies

```sql
-- Temp bucket - auto-cleanup after 24 hours
CREATE POLICY "Temp authenticated access" ON storage.objects
    FOR ALL USING (
        bucket_id = 'temp'
        AND auth.role() = 'authenticated'
    );

-- Cleanup function
CREATE OR REPLACE FUNCTION storage.cleanup_temp_files()
RETURNS void AS $$
BEGIN
    DELETE FROM storage.objects
    WHERE bucket_id = 'temp'
    AND created_at < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup
SELECT cron.schedule('cleanup-temp-files', '0 */6 * * *', 'SELECT storage.cleanup_temp_files()');
```

---

## 6. File Size Limits and Allowed MIME Types

### 6.1 Configuration Table

| Bucket | Max Size | Allowed MIME Types |
|--------|----------|-------------------|
| avatars | 2MB | image/jpeg, image/png, image/webp |
| documents | 50MB | PDF, DOC, DOCX, JPEG, PNG, DICOM |
| images | 50MB | JPEG, PNG, DICOM, TIFF |
| exports | 100MB | ZIP, CSV, JSON |
| temp | 50MB | */* |

### 6.2 File Type Validation

```typescript
// Client-side file validation
const ALLOWED_TYPES: Record<string, string[]> = {
    avatars: ['image/jpeg', 'image/png', 'image/webp'],
    documents: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
        'application/dicom',
    ],
    images: ['image/jpeg', 'image/png', 'image/dicom', 'image/tiff'],
    exports: [
        'application/zip',
        'application/x-zip-compressed',
        'text/csv',
        'application/json',
    ],
};

const MAX_SIZES: Record<string, number> = {
    avatars: 2 * 1024 * 1024,      // 2MB
    documents: 50 * 1024 * 1024,   // 50MB
    images: 50 * 1024 * 1024,      // 50MB
    exports: 100 * 1024 * 1024,    // 100MB
    temp: 50 * 1024 * 1024,        // 50MB
};

export function validateFile(
    file: File,
    bucket: string
): { valid: boolean; error?: string } {
    const allowedTypes = ALLOWED_TYPES[bucket];
    const maxSize = MAX_SIZES[bucket];

    if (!allowedTypes) {
        return { valid: false, error: 'Invalid bucket' };
    }

    if (!allowedTypes.includes(file.type)) {
        return { 
            valid: false, 
            error: `File type ${file.type} not allowed. Allowed: ${allowedTypes.join(', ')}` 
        };
    }

    if (file.size > maxSize) {
        return { 
            valid: false, 
            error: `File too large. Max size: ${formatBytes(maxSize)}` 
        };
    }

    return { valid: true };
}
```

---

## 7. Image Transformation (imgproxy)

### 7.1 imgproxy Configuration

| Setting | Value | Description |
|---------|-------|-------------|
| `IMGPROXY_URL` | http://supabase-imgproxy:5001 | imgproxy endpoint |
| `IMGPROXY_REQUEST_TIMEOUT` | 15 | Request timeout (seconds) |
| `ENABLE_IMAGE_TRANSFORMATION` | true | Enable transformations |

### 7.2 imgproxy Secrets

| Setting | Value | Description |
|---------|-------|-------------|
| `IMGPROXY_SECRET` | ${IMGPROXY_SECRET} | Signing secret |
| `IMGPROXY_SALT` | ${IMGPROXY_SALT} | Salt for URLs |

### 7.3 Transformation Options

```ini
# imgproxy environment variables
IMGPROXY_BIND=:5001
IMGPROXY_READ_TIMEOUT=10
IMGPROXY_WRITE_TIMEOUT=10
IMGPROXY_KEEP_ALIVE_TIMEOUT=10

# Security
IMGPROXY_SECRET=${IMGPROXY_SECRET}
IMGPROXY_SALT=${IMGPROXY_SALT}

# Size limits
IMGPROXY_MAX_SRC_RESOLUTION=50
IMGPROXY_MAX_SRC_FILE_SIZE=52428800
IMGPROXY_MAX_ANIMATION_FRAMES=100

# Format support
IMGPROXY_ENABLE_WEBP_DETECTION=true
IMGPROXY_ENABLE_AVIF_DETECTION=true
IMGPROXY_ENABLE_CLIENT_HINTS=true

# Preferred formats (in order)
IMGPROXY_PREFERRED_FORMATS=avif,webp,jpeg
IMGPROXY_FORMAT_QUALITY=avif=80,webp=85,jpeg=85
```

### 7.4 Client-Side Transformations

```typescript
// Generate transformed image URL
function getTransformedImageUrl(
    bucket: string,
    path: string,
    options: {
        width?: number;
        height?: number;
        quality?: number;
        format?: 'webp' | 'avif' | 'jpeg';
    }
): string {
    const { width, height, quality = 80, format = 'webp' } = options;
    
    // Build transformation string
    const transforms: string[] = [];
    if (width) transforms.push(`w:${width}`);
    if (height) transforms.push(`h:${height}`);
    transforms.push(`q:${quality}`);
    transforms.push(`f:${format}`);
    
    const transformString = transforms.join('/');
    
    // Sign the URL
    const pathToSign = `/rt:${transformString}/${bucket}/${path}`;
    const signature = generateImgproxySignature(pathToSign);
    
    return `${STORAGE_URL}/${signature}${pathToSign}`;
}

// Usage
const thumbnailUrl = getTransformedImageUrl('avatars', 'user123/profile.png', {
    width: 100,
    height: 100,
    quality: 80,
    format: 'webp',
});
```

---

## 8. Signed URL Configuration

### 8.1 URL Signing Settings

| Setting | Value | Description |
|---------|-------|-------------|
| `SIGNED_URL_EXPIRATION_TIME` | 600 | Default expiry: 10 minutes |
| `SIGNED_URL_USE_CDN` | false | Don't use CDN (HIPAA) |

### 8.2 Creating Signed URLs

```typescript
// Create signed URL for temporary access
async function createSignedUrl(
    bucket: string,
    path: string,
    expiresIn: number = 600
) {
    const { data, error } = await supabase
        .storage
        .from(bucket)
        .createSignedUrl(path, expiresIn);
    
    if (error) throw error;
    return data.signedUrl;
}

// Usage for medical images
async function getMedicalImageUrl(patientId: string, imageId: string) {
    const path = `${tenantId}/${patientId}/${imageId}.dcm`;
    return createSignedUrl('images', path, 300); // 5 minutes
}
```

### 8.3 Download with Signed URL

```typescript
// Download file with signed URL
async function downloadFile(signedUrl: string): Promise<Blob> {
    const response = await fetch(signedUrl);
    if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`);
    }
    return response.blob();
}

// View in browser
function openSignedUrl(signedUrl: string) {
    window.open(signedUrl, '_blank');
}
```

---

## 9. TUS Resumable Uploads

### 9.1 TUS Configuration

| Setting | Value | Description |
|---------|-------|-------------|
| `TUS_ENABLED` | true | Enable resumable uploads |
| `TUS_URL_PATH` | /upload/resumable | TUS endpoint |
| `TUS_ALLOW_S3_MULTIPART` | true | Allow multipart to S3 |

### 9.2 Client Upload Implementation

```typescript
import { Upload } from 'tus-js-client';

async function uploadWithResume(
    file: File,
    bucket: string,
    path: string,
    onProgress: (progress: number) => void
) {
    const upload = new Upload(file, {
        endpoint: `${STORAGE_URL}/upload/resumable`,
        retryDelays: [0, 3000, 5000, 10000, 20000],
        headers: {
            authorization: `Bearer ${accessToken}`,
            'x-upsert': 'true',
        },
        metadata: {
            bucketName: bucket,
            objectName: path,
            contentType: file.type,
            cacheControl: '3600',
        },
        onError: (error) => {
            console.error('Upload failed:', error);
        },
        onProgress: (bytesUploaded, bytesTotal) => {
            const progress = (bytesUploaded / bytesTotal) * 100;
            onProgress(progress);
        },
        onSuccess: () => {
            console.log('Upload complete');
        },
    });

    // Check for previous uploads
    const previousUploads = await upload.findPreviousUploads();
    if (previousUploads.length > 0) {
        upload.resumeFromPreviousUpload(previousUploads[0]);
    }

    upload.start();
    return upload;
}
```

---

## 10. CORS Configuration

### 10.1 Environment Variables

| Setting | Value |
|---------|-------|
| `ENABLE_CORS` | true |
| `CORS_ALLOW_ORIGIN` | https://khanect.io,https://app.khanect.io,https://patient.khanect.io,https://staff.khanect.io |
| `CORS_ALLOW_METHODS` | GET,POST,PUT,DELETE,OPTIONS,PATCH |
| `CORS_ALLOW_HEADERS` | authorization,x-client-info,apikey,content-type,x-request-id |

### 10.2 Kong CORS Plugin

```yaml
# Kong CORS configuration
plugins:
  - name: cors
    config:
      origins:
        - "https://khanect.io"
        - "https://app.khanect.io"
        - "https://patient.khanect.io"
        - "https://staff.khanect.io"
      methods:
        - GET
        - POST
        - PUT
        - DELETE
        - OPTIONS
        - PATCH
      headers:
        - authorization
        - x-client-info
        - apikey
        - content-type
        - x-request-id
      exposed_headers:
        - etag
        - x-amz-meta-owner
      credentials: true
      max_age: 3000
```

---

## 11. Security Configuration

### 11.1 Rate Limiting

| Setting | Value | Description |
|---------|-------|-------------|
| `ENABLE_RATE_LIMITER` | true | Enable rate limiting |
| `RATE_LIMITER_DRIVER` | memory | In-memory rate limiter |
| `RATE_LIMITER_RENDEZVOUS_KEY` | (empty) | Distributed key |

### 11.2 Virus Scanning (ClamAV Integration)

```yaml
# ClamAV sidecar for virus scanning
apiVersion: apps/v1
kind: Deployment
metadata:
  name: storage-with-clamav
spec:
  template:
    spec:
      containers:
        - name: storage
          image: supabase/storage-api:v1.10.1
          volumeMounts:
            - name: scan-queue
              mountPath: /tmp/scan
        - name: clamav
          image: clamav/clamav:latest
          volumeMounts:
            - name: scan-queue
              mountPath: /var/lib/clamav/scan
```

### 11.3 Encryption at Rest

```yaml
# DigitalOcean Spaces encryption
# Server-side encryption is enabled by default

# Additional client-side encryption for PHI
apiVersion: v1
kind: Secret
metadata:
  name: storage-encryption-keys
  namespace: supabase
type: Opaque
stringData:
  ENCRYPTION_KEY: "${CLIENT_SIDE_ENCRYPTION_KEY}"
```

---

## 12. Audit Logging

### 12.1 Storage Audit Table

```sql
-- Create storage audit log
CREATE TABLE storage.audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type TEXT NOT NULL,
    bucket_id TEXT,
    object_path TEXT,
    user_id UUID,
    action TEXT NOT NULL,
    ip_address INET,
    user_agent TEXT,
    file_size BIGINT,
    mime_type TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for audit queries
CREATE INDEX idx_storage_audit_user ON storage.audit_log(user_id, created_at);
CREATE INDEX idx_storage_audit_bucket ON storage.audit_log(bucket_id, created_at);
CREATE INDEX idx_storage_audit_event ON storage.audit_log(event_type, created_at);

-- Only service role can read audit logs
ALTER TABLE storage.audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY storage_audit_service_only ON storage.audit_log
    FOR SELECT USING (auth.role() = 'service_role');
```

### 12.2 Audit Trigger

```sql
-- Function to log storage operations
CREATE OR REPLACE FUNCTION storage.log_storage_operation()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO storage.audit_log (
        event_type,
        bucket_id,
        object_path,
        user_id,
        action,
        ip_address,
        file_size,
        mime_type
    ) VALUES (
        TG_OP,
        COALESCE(NEW.bucket_id, OLD.bucket_id),
        COALESCE(NEW.name, OLD.name),
        COALESCE(NEW.owner, OLD.owner)::UUID,
        TG_OP,
        inet_client_addr(),
        COALESCE(NEW.metadata->>'size', OLD.metadata->>'size')::BIGINT,
        COALESCE(NEW.metadata->>'mimetype', OLD.metadata->>'mimetype')
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Attach trigger
CREATE TRIGGER storage_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON storage.objects
    FOR EACH ROW EXECUTE FUNCTION storage.log_storage_operation();
```

---

## 13. Monitoring

### 13.1 Health Checks

```yaml
# Kubernetes probes
livenessProbe:
  httpGet:
    path: /health
    port: 5000
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 3

readinessProbe:
  httpGet:
    path: /health
    port: 5000
  initialDelaySeconds: 10
  periodSeconds: 5
  timeoutSeconds: 3
  failureThreshold: 3
```

### 13.2 Metrics

| Metric | Description |
|--------|-------------|
| `storage_uploads_total` | Total uploads |
| `storage_upload_bytes` | Total bytes uploaded |
| `storage_downloads_total` | Total downloads |
| `storage_download_bytes` | Total bytes downloaded |
| `storage_errors_total` | Total errors |

---

## 14. Resource Allocation

| Component | CPU Request | CPU Limit | Memory Request | Memory Limit |
|-----------|-------------|-----------|----------------|--------------|
| Storage API | 100m | 500m | 256Mi | 1024Mi |
| imgproxy | 50m | 250m | 128Mi | 512Mi |

**Phase 06 Quotas:** 8 CPU, 16Gi memory, 15 pods  
**Storage API (2 replicas):** 1 CPU, 2Gi memory  
**imgproxy (1 replica):** 0.25 CPU, 512Mi memory  
**Total:** 1.25 CPU, 2.5Gi memory

---

## 15. Complete Configuration

```yaml
# storage-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: supabase-storage
  namespace: supabase
spec:
  replicas: 2
  selector:
    matchLabels:
      app: supabase-storage
  template:
    metadata:
      labels:
        app: supabase-storage
    spec:
      containers:
        - name: storage
          image: supabase/storage-api:v1.10.1
          ports:
            - containerPort: 5000
          env:
            - name: ANON_KEY
              valueFrom:
                secretKeyRef:
                  name: supabase-jwt
                  key: ANON_KEY
            - name: SERVICE_KEY
              valueFrom:
                secretKeyRef:
                  name: supabase-jwt
                  key: SERVICE_ROLE_KEY
            - name: TENANT_ID
              value: "khanect"
            - name: REGION
              value: "blr1"
            - name: POSTGREST_URL
              value: "http://supabase-rest:3000"
            - name: PGRST_JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: supabase-jwt
                  key: JWT_SECRET
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: supabase-db-credentials
                  key: DATABASE_URL
            - name: STORAGE_BACKEND
              value: "s3"
            - name: STORAGE_S3_BUCKET
              value: "khanect-healthcare-storage"
            - name: STORAGE_S3_ENDPOINT
              value: "https://blr1.digitaloceanspaces.com"
            - name: STORAGE_S3_REGION
              value: "blr1"
            - name: STORAGE_S3_ACCESS_KEY_ID
              valueFrom:
                secretKeyRef:
                  name: supabase-storage-secrets
                  key: SPACES_ACCESS_KEY_ID
            - name: STORAGE_S3_SECRET_ACCESS_KEY
              valueFrom:
                secretKeyRef:
                  name: supabase-storage-secrets
                  key: SPACES_SECRET_ACCESS_KEY
            - name: FILE_SIZE_LIMIT
              value: "52428800"
            - name: ENABLE_IMAGE_TRANSFORMATION
              value: "true"
            - name: IMGPROXY_URL
              value: "http://supabase-imgproxy:5001"
            - name: TUS_ENABLED
              value: "true"
            - name: ENABLE_CORS
              value: "true"
            - name: CORS_ALLOW_ORIGIN
              value: "https://khanect.io,https://app.khanect.io,https://patient.khanect.io,https://staff.khanect.io"
          resources:
            requests:
              cpu: 100m
              memory: 256Mi
            limits:
              cpu: 500m
              memory: 1024Mi
          volumeMounts:
            - name: storage-cache
              mountPath: /var/lib/storage
      volumes:
        - name: storage-cache
          emptyDir:
            sizeLimit: 10Gi
```

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-27 | Platform Team | Initial Storage configuration |
