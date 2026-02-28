# Mobile Client Version Lock Policy

> **Evidence ID:** EVID-P05-client-mobile-version-lock-20260227  
> **Phase:** 05 - Contract-First API Program Setup  
> **Subagent:** 4 (Mobile Client Integrator)  
> **Date:** 2026-02-27  
> **Status:** Complete

---

## Executive Summary

This document establishes the version lock policy for mobile clients, addressing the unique constraints of mobile app distribution through app stores. Unlike web clients that can be updated instantly, mobile apps require explicit user action for updates, necessitating careful API versioning, backward compatibility guarantees, and force update strategies.

---

## 1. Mobile Distribution Constraints

### Update Timeline Reality

```
┌────────────────────────────────────────────────────────────────────────┐
│                    Mobile Update Distribution Timeline                  │
├────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Day 0    Day 1-2      Day 3-7        Day 7-14        Day 14-30       │
│    │         │            │               │                │           │
│    ▼         ▼            ▼               ▼                ▼           │
│  ┌────┐   ┌────┐      ┌────┐         ┌────┐          ┌────┐          │
│  │100%│   │15% │      │50% │         │80% │          │95% │          │
│  │New │   │Old │      │Old │         │Old │          │Old │          │
│  │Code│   │95% │      │50% │         │20% │          │5%  │          │
│  └────┘   └────┘      └────┘         └────┘          └────┘          │
│                                                                         │
│  Release  App Store    Early           Late             Laggard        │
│  Submitted Review      Adopters        Majority         Users          │
│                                                                         │
└────────────────────────────────────────────────────────────────────────┘
```

### Key Constraints

| Constraint | Impact | Mitigation |
|------------|--------|------------|
| App Store Review | 1-2 day delay | Staged rollouts, early submission |
| User Update Rate | 30-day tail | Backward compatibility windows |
| Force Update Friction | User churn | Graceful degradation first |
| Rollback Impossible | Forward-only fixes | Feature flags, canary releases |

---

## 2. Version Lock Strategy

### Semantic Versioning for Mobile

```
┌─────────────────────────────────────────────────────────────────┐
│                  Mobile API Version Format                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   API Version:  YYYY-MM-DD-REVISION                              │
│   Example:      2026-02-27-001                                  │
│                                                                  │
│   Components:                                                    │
│   ┌──────────┬────────────────────────────────────────────────┐ │
│   │ Date     │ API contract freeze date                       │ │
│   │ Revision │ Incremental revision for hotfixes              │ │
│   └──────────┴────────────────────────────────────────────────┘ │
│                                                                  │
│   Mobile Client Bundle Version:                                  │
│   ┌───────────────────────────────────────────────────────────┐ │
│   │ APP_VERSION.API_VERSION                                   │ │
│   │ Example: 2.5.1.2026-02-27-001                             │ │
│   └───────────────────────────────────────────────────────────┘ │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### API Contract Compatibility Matrix

| Change Type | Breaking? | Mobile Handling | Grace Period |
|-------------|-----------|-----------------|--------------|
| New endpoint | No | Available immediately | N/A |
| New optional field | No | Ignore unknown fields | N/A |
| New required field | **Yes** | Default value server-side | 90 days |
| Field rename | **Yes** | Dual field period | 90 days |
| Field removal | **Yes** | Deprecation warning first | 180 days |
| Endpoint removal | **Yes** | Force update required | 180 days |
| Response format change | **Yes** | Version negotiation | 90 days |

### Client Version Pinning

```typescript
// packages/api-client-mobile/src/version.ts
/**
 * Mobile client version configuration
 * This file is auto-generated during build
 */

// API version this client was generated from
export const API_VERSION = '2026-02-27-001';

// Minimum API version this client supports
export const MIN_API_VERSION = '2026-01-01-001';

// Feature flags for this client
export const CLIENT_FEATURES = {
  // Enable new appointment booking flow
  newBookingFlow: false,
  
  // Enable real-time task updates
  realtimeTasks: true,
  
  // Enable barcode medication admin
  barcodeMedAdmin: false,
  
  // Enable offline document upload
  offlineUploads: true,
} as const;

// Version compatibility check
export function isCompatibleWith(serverVersion: string): {
  compatible: boolean;
  action?: 'none' | 'warn' | 'force-update';
  message?: string;
} {
  // Parse versions
  const clientDate = parseVersionDate(API_VERSION);
  const serverDate = parseVersionDate(serverVersion);
  const minDate = parseVersionDate(MIN_API_VERSION);
  
  // Server is newer than client supports
  if (serverDate > clientDate) {
    return {
      compatible: false,
      action: 'warn',
      message: 'A new app version is available with improved features.',
    };
  }
  
  // Server is older than minimum supported
  if (serverDate < minDate) {
    return {
      compatible: false,
      action: 'force-update',
      message: 'Your app version is no longer supported. Please update to continue.',
    };
  }
  
  return { compatible: true };
}

function parseVersionDate(version: string): number {
  const match = version.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return 0;
  return parseInt(match[1] + match[2] + match[3], 10);
}
```

---

## 3. Force Update Strategy

### Update Levels

```typescript
// apps/mobile-patient/src/lib/updateManager.ts
export enum UpdateSeverity {
  /** No action required */
  NONE = 'none',
  
  /** Soft prompt - user can dismiss */
  RECOMMENDED = 'recommended',
  
  /** Persistent banner - highly encouraged */
  IMPORTANT = 'important',
  
  /** Blocking - app unusable until update */
  CRITICAL = 'critical',
}

interface UpdateCheckResponse {
  severity: UpdateSeverity;
  currentVersion: string;
  minimumVersion: string;
  latestVersion: string;
  storeUrl: string;
  message: string;
  forceBy: string; // ISO date when critical becomes blocking
}
```

### Implementation

```typescript
// apps/mobile-patient/src/components/UpdatePrompt.tsx
import { useEffect, useState } from 'react';
import { View, Text, Modal, Pressable, Linking } from 'react-native';
import * as Application from 'expo-application';
import { apiClient } from '@khanect/api-client-mobile';
import { UpdateSeverity } from '../lib/updateManager';

export function UpdatePrompt() {
  const [updateInfo, setUpdateInfo] = useState<UpdateCheckResponse | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    checkForUpdate();
  }, []);

  const checkForUpdate = async () => {
    const currentVersion = Application.nativeApplicationVersion;
    
    const { data, error } = await apiClient.GET('/version/check', {
      params: {
        query: {
          platform: 'ios', // or 'android'
          currentVersion: currentVersion!,
          apiVersion: API_VERSION,
        },
      },
    });

    if (error || !data) return;

    // Critical updates cannot be dismissed
    if (data.severity === UpdateSeverity.CRITICAL) {
      setUpdateInfo(data);
    } else if (data.severity !== UpdateSeverity.NONE && !dismissed) {
      setUpdateInfo(data);
    }
  };

  const handleUpdate = () => {
    if (updateInfo?.storeUrl) {
      Linking.openURL(updateInfo.storeUrl);
    }
  };

  const handleDismiss = () => {
    if (updateInfo?.severity === UpdateSeverity.CRITICAL) return;
    setDismissed(true);
    setUpdateInfo(null);
  };

  if (!updateInfo) return null;

  const isBlocking = updateInfo.severity === UpdateSeverity.CRITICAL;

  return (
    <Modal
      visible={!!updateInfo}
      transparent={!isBlocking}
      animationType="slide"
    >
      <View style={styles.container}>
        <View style={[styles.content, isBlocking && styles.blocking]}>
          <Text style={styles.title}>
            {isBlocking ? 'Update Required' : 'Update Available'}
          </Text>
          
          <Text style={styles.message}>{updateInfo.message}</Text>
          
          <Pressable style={styles.updateButton} onPress={handleUpdate}>
            <Text style={styles.buttonText}>Update Now</Text>
          </Pressable>
          
          {!isBlocking && (
            <Pressable style={styles.dismissButton} onPress={handleDismiss}>
              <Text>Maybe Later</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}
```

### Server-Side Version Endpoint

```yaml
# contracts/openapi/version-endpoint.yaml
paths:
  /version/check:
    get:
      summary: Check app version compatibility
      parameters:
        - name: platform
          in: query
          required: true
          schema:
            type: string
            enum: [ios, android]
        - name: currentVersion
          in: query
          required: true
          schema:
            type: string
        - name: apiVersion
          in: query
          required: true
          schema:
            type: string
      responses:
        200:
          description: Version check result
          content:
            application/json:
              schema:
                type: object
                properties:
                  severity:
                    type: string
                    enum: [none, recommended, important, critical]
                  currentVersion:
                    type: string
                  minimumVersion:
                    type: string
                  latestVersion:
                    type: string
                  storeUrl:
                    type: string
                  message:
                    type: string
                  forceBy:
                    type: string
                    format: date-time
```

---

## 4. Graceful Degradation

### Feature Flag System

```typescript
// packages/api-client-mobile/src/features.ts
interface FeatureConfig {
  enabled: boolean;
  minApiVersion?: string;
  minAppVersion?: string;
  fallback?: () => void;
}

export class FeatureFlags {
  private static flags: Map<string, FeatureConfig> = new Map();

  static register(name: string, config: FeatureConfig): void {
    this.flags.set(name, config);
  }

  static isEnabled(name: string): boolean {
    const config = this.flags.get(name);
    if (!config) return false;
    return config.enabled;
  }

  static async syncWithServer(): Promise<void> {
    const { data, error } = await apiClient.GET('/features');
    if (error || !data) return;

    // Update flags based on server response
    Object.entries(data.features).forEach(([name, config]) => {
      const existing = this.flags.get(name);
      if (existing) {
        this.flags.set(name, { ...existing, ...config });
      }
    });
  }
}

// Register patient app features
FeatureFlags.register('newBookingFlow', {
  enabled: false,
  minApiVersion: '2026-03-01-001',
  fallback: () => {
    // Navigate to legacy booking screen
  },
});

FeatureFlags.register('offlineUploads', {
  enabled: true,
  minApiVersion: '2026-02-01-001',
});
```

### API Negotiation

```typescript
// packages/api-client-mobile/src/negotiation.ts
/**
 * API version negotiation for gradual rollout
 */

interface NegotiatedEndpoint {
  path: string;
  method: string;
  version: string;
}

export class APINegotiation {
  private static negotiatedEndpoints: Map<string, NegotiatedEndpoint> = new Map();

  static async negotiate(): Promise<void> {
    const { data, error } = await apiClient.GET('/api/capabilities', {
      params: {
        query: {
          clientVersion: API_VERSION,
          platform: Platform.OS,
        },
      },
    });

    if (error || !data) {
      // Fall back to default endpoints
      return;
    }

    // Store negotiated endpoints
    data.endpoints.forEach((ep: NegotiatedEndpoint) => {
      const key = `${ep.method}:${ep.path}`;
      this.negotiatedEndpoints.set(key, ep);
    });
  }

  static getEndpoint(path: string, method: string): NegotiatedEndpoint | null {
    const key = `${method}:${path}`;
    return this.negotiatedEndpoints.get(key) || null;
  }
}

// Usage in API calls
async function fetchAppointments() {
  const endpoint = APINegotiation.getEndpoint('/schedule/events', 'GET');
  
  // Use negotiated version if available
  const path = endpoint?.version 
    ? `/v${endpoint.version}/schedule/events`
    : '/schedule/events';
    
  return apiClient.GET(path as any);
}
```

---

## 5. App Store Review Considerations

### Review Guidelines Compliance

| Guideline | Requirement | Implementation |
|-----------|-------------|----------------|
| 2.3.10 | Accurate metadata | Version notes describe API compatibility |
| 4.2 | Minimum functionality | App works offline with cached data |
| 5.1.1 | Data collection | Clear privacy policy for health data |
| 5.6 | Developer Code of Conduct | No forced updates for minor features |

### Review Preparation Checklist

```markdown
## Pre-Submission Checklist

- [ ] Test with minimum supported API version
- [ ] Verify offline functionality works
- [ ] Check force update logic (must not be too aggressive)
- [ ] Update app store screenshots
- [ ] Review privacy policy for new data types
- [ ] Test on oldest supported iOS/Android version
- [ ] Verify API version negotiation works
```

### Staged Rollout Strategy

```
┌─────────────────────────────────────────────────────────────────┐
│                   Phased Release Strategy                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Phase 1: Internal (Day 0)                                       │
│  ├── TestFlight / Internal Testing                               │
│  └── 100% team testing                                           │
│                                                                  │
│  Phase 2: Beta (Day 1-3)                                         │
│  ├── TestFlight External / Google Play Beta                      │
│  └── ~1000 users, 5% of user base                                │
│                                                                  │
│  Phase 3: Phased Production (Day 3-7)                            │
│  ├── 10% → 25% → 50% → 100%                                      │
│  └── Monitor crash rates and API errors                          │
│                                                                  │
│  Phase 4: Full Release (Day 7+)                                  │
│  └── Monitor for 7 days before next release                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. CI/CD Integration

### Version Injection

```yaml
# .github/workflows/mobile-release.yaml
name: Mobile Release

on:
  push:
    tags:
      - 'mobile-v*'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Extract API Version
        id: api-version
        run: |
          API_VERSION=$(cat contracts/openapi/mobile-api.yaml | grep 'version:' | head -1 | awk '{print $2}')
          echo "API_VERSION=$API_VERSION" >> $GITHUB_OUTPUT
      
      - name: Inject Version
        run: |
          cat > packages/api-client-mobile/src/version.ts << EOF
          // Auto-generated during build
          export const API_VERSION = '${{ steps.api-version.outputs.API_VERSION }}';
          export const MIN_API_VERSION = '${{ vars.MIN_API_VERSION }}';
          export const BUILD_TIMESTAMP = '${{ github.event.head_commit.timestamp }}';
          export const GIT_SHA = '${{ github.sha }}';
          EOF
      
      - name: Build Apps
        run: |
          cd apps/mobile-patient
          eas build --platform all --non-interactive
          
          cd apps/mobile-staff
          eas build --platform all --non-interactive
```

### Version Matrix

| App Version | API Version | Min API | Status | Sunset Date |
|-------------|-------------|---------|--------|-------------|
| 2.5.0 | 2026-02-27-001 | 2026-01-01-001 | Active | 2026-08-27 |
| 2.4.0 | 2026-02-01-001 | 2025-12-01-001 | Maintenance | 2026-05-01 |
| 2.3.0 | 2026-01-15-001 | 2025-11-01-001 | Deprecated | 2026-03-15 |
| <2.3.0 | <2026-01-15 | - | Unsupported | - |

---

## 7. Error Handling for Version Mismatches

### Client-Side Handler

```typescript
// packages/api-client-mobile/src/errorHandler.ts
import { API_VERSION, isCompatibleWith } from './version';

export function handleAPIError(error: any): {
  type: 'version-mismatch' | 'auth' | 'network' | 'unknown';
  action: 'retry' | 'update' | 'logout' | 'ignore';
  message: string;
} {
  // Check for version mismatch headers
  const serverVersion = error.headers?.['x-api-version'];
  
  if (serverVersion) {
    const compatibility = isCompatibleWith(serverVersion);
    
    if (!compatibility.compatible) {
      return {
        type: 'version-mismatch',
        action: compatibility.action === 'force-update' ? 'update' : 'ignore',
        message: compatibility.message || 'Version mismatch detected',
      };
    }
  }
  
  // Check for 426 Upgrade Required
  if (error.status === 426) {
    return {
      type: 'version-mismatch',
      action: 'update',
      message: 'This app version is no longer supported. Please update.',
    };
  }
  
  // Check for 410 Gone (endpoint removed)
  if (error.status === 410) {
    return {
      type: 'version-mismatch',
      action: 'update',
      message: 'This feature is no longer available. Please update your app.',
    };
  }
  
  // Handle other errors...
  return {
    type: 'unknown',
    action: 'ignore',
    message: error.message || 'An unexpected error occurred',
  };
}
```

### Server-Side Response Headers

```http
# Standard API response headers
HTTP/1.1 200 OK
X-API-Version: 2026-02-27-001
X-API-Min-Version: 2026-01-01-001
X-Client-Supported: true
X-Deprecation-Warning: 

# Version mismatch response
HTTP/1.1 426 Upgrade Required
X-API-Version: 2026-03-01-001
X-Client-Version: 2026-02-01-001
X-Update-Required: true
X-Update-Url: https://apps.apple.com/app/id123456
```

---

## 8. Monitoring and Analytics

### Version Distribution Tracking

```typescript
// Track active client versions
interface VersionMetrics {
  appVersion: string;
  apiVersion: string;
  platform: 'ios' | 'android';
  installDate: string;
  lastActive: string;
  updateSource: 'app-store' | 'in-app' | 'force';
}

// Report to analytics on API calls
apiClient.use({
  onRequest({ request }) {
    request.headers.set('X-Client-Version', API_VERSION);
    request.headers.set('X-App-Version', Application.nativeApplicationVersion || 'unknown');
    return request;
  },
});
```

### Dashboard Metrics

| Metric | Alert Threshold | Action |
|--------|-----------------|--------|
| % on latest version | <70% after 14 days | Increase update prompt severity |
| % on deprecated | >10% | Extend support window |
| Force update rate | >5% of DAU | Review update policy |
| Version mismatch errors | >100/day | Emergency patch |

---

## 9. Success Criteria

| Criterion | Target | Status |
|-----------|--------|--------|
| Version pinning | API version embedded in client | ✅ Spec |
| Force update capability | Blocking updates for critical issues | ✅ Spec |
| Graceful degradation | Feature flags for new endpoints | ✅ Spec |
| Backward compatibility | 90-day deprecation window | ✅ Spec |
| Update adoption | 80% within 14 days | ⬜ Monitor |
| Zero forced updates for breaking changes | 180-day notice | ✅ Policy |

---

## Related Documents

- EVID-P05-client-mobile-config-20260227.md - General mobile client configuration
- EVID-P05-client-mobile-patient-20260227.md - Patient app integration
- EVID-P05-client-mobile-staff-20260227.md - Staff app integration
- contracts/openapi/version-endpoint.yaml - Version check API specification
