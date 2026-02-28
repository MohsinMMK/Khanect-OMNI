# API Version Policy for Web Clients

**Phase:** 05 - Contract-First API Program Setup  
**Deliverable:** Client Web Version Policy  
**Date:** 2026-02-27  
**Owner:** Subagent 3 (Web Client Integrator)

---

## Overview

This document defines the API versioning strategy for the Khanect Omni Health platform's web clients, ensuring stable integrations while allowing API evolution.

## Semver Strategy

### Version Format

```
MAJOR.MINOR.PATCH
│     │     │
│     │     └── Bug fixes, security patches (no contract changes)
│     │
│     -------- Non-breaking additions (new endpoints, optional fields)
│
------------- Breaking changes (removed fields, required params, new validations)
```

### API Version Alignment

| API Version | Client Constraint | Compatibility |
|-------------|-------------------|---------------|
| `1.0.0` | `^1.0.0` | Initial release |
| `1.1.0` (new endpoints) | `^1.0.0` | ✅ Compatible |
| `1.2.0` (optional fields) | `^1.0.0` | ✅ Compatible |
| `2.0.0` (breaking changes) | `^2.0.0` | ⚠️ Requires update |

### Breaking Change Definition

A change is **breaking** if it causes existing client code to:

1. **Fail to compile** (removed fields, changed types)
2. **Fail at runtime** (new required parameters, stricter validation)
3. **Produce incorrect results** (changed default values, modified behavior)

### Breaking Changes Examples

| Change | Breaking? | Semver Impact |
|--------|-----------|---------------|
| Remove field from response | ✅ Yes | MAJOR |
| Rename field | ✅ Yes | MAJOR |
| Change field type | ✅ Yes | MAJOR |
| Add new required parameter | ✅ Yes | MAJOR |
| Change default value | ✅ Yes | MAJOR |
| Add new optional field | ❌ No | MINOR |
| Add new endpoint | ❌ No | MINOR |
| Make required field optional | ❌ No | MINOR |
| Fix validation bug | ⚠️ Maybe | PATCH/MAJOR |
| Security fix requiring changes | ✅ Yes | MAJOR |

## Client Version Pinning

### Dependency Specification

```json
{
  "dependencies": {
    "@khanect/api-client": "^1.2.0"
  }
}
```

### Pinning Strategy by Environment

| Environment | Pinning Strategy | Example |
|-------------|------------------|---------|
| Development | Latest minor | `^1.x` |
| Staging | Specific minor | `~1.2.0` |
| Production | Exact version | `1.2.3` |

### Lockfile Enforcement

```yaml
# .github/workflows/validate-lockfile.yml
name: Validate Lockfile

on:
  pull_request:
    paths:
      - 'bun.lock'
      - 'package.json'

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Check lockfile sync
        run: |
          bun install --frozen-lockfile
          
      - name: Verify api-client version
        run: |
          INSTALLED_VERSION=$(bun pm ls | grep @khanect/api-client | awk '{print $2}')
          LOCKED_VERSION=$(cat bun.lock | grep -A1 '@khanect/api-client' | tail -1 | tr -d '",' | xargs)
          echo "Installed: $INSTALLED_VERSION"
          echo "Locked: $LOCKED_VERSION"
          [ "$INSTALLED_VERSION" = "$LOCKED_VERSION" ] || exit 1
```

## Breaking Change Detection Workflow

### 1. OpenAPI Diff Analysis

```typescript
// scripts/detect-breaking-changes.ts
import { diff } from 'openapi-diff';
import { readFileSync } from 'fs';

interface BreakingChange {
  type: 'removed' | 'modified' | 'added-required';
  path: string;
  description: string;
}

async function detectBreakingChanges(
  oldSpec: string,
  newSpec: string
): Promise<BreakingChange[]> {
  const oldOpenApi = JSON.parse(readFileSync(oldSpec, 'utf-8'));
  const newOpenApi = JSON.parse(readFileSync(newSpec, 'utf-8'));

  const result = await diff(oldOpenApi, newOpenApi);

  const breakingChanges: BreakingChange[] = [];

  // Check for removed endpoints
  result.breakingDifferences?.forEach((diff) => {
    if (diff.type === 'removed') {
      breakingChanges.push({
        type: 'removed',
        path: diff.path,
        description: `Removed ${diff.path}`,
      });
    }
  });

  // Check for removed or renamed fields
  result.nonBreakingDifferences?.forEach((diff) => {
    // Analyze for potentially breaking changes
    if (diff.type === 'changed' && diff.path.includes('required')) {
      breakingChanges.push({
        type: 'added-required',
        path: diff.path,
        description: `Added required field at ${diff.path}`,
      });
    }
  });

  return breakingChanges;
}

// CI Integration
async function main(): Promise<void> {
  const changes = await detectBreakingChanges(
    './specs/openapi.old.json',
    './specs/openapi.new.json'
  );

  if (changes.length > 0) {
    console.error('❌ Breaking changes detected:');
    changes.forEach((c) => console.error(`  - ${c.type}: ${c.description}`));
    process.exit(1);
  }

  console.log('✅ No breaking changes detected');
}

main();
```

### 2. CI Pipeline Integration

```yaml
# .github/workflows/breaking-change-detection.yml
name: Breaking Change Detection

on:
  pull_request:
    paths:
      - 'packages/api-client/specs/**'
      - 'apps/**/openapi.json'

jobs:
  detect-breaking-changes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Bun
        uses: oven-sh/setup-bun@v1

      - name: Download base spec
        run: |
          curl -o openapi.base.json \
            "https://api.khanect.health/v1/openapi.json"

      - name: Build new spec
        run: |
          cd apps/api
          bun run build:openapi
          cp dist/openapi.json ../../openapi.new.json

      - name: Detect breaking changes
        run: |
          bun run scripts/detect-breaking-changes.ts \
            openapi.base.json \
            openapi.new.json

      - name: Comment PR
        if: failure()
        uses: actions/github-script@v7
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: '⚠️ **Breaking changes detected in API**\n\n' +
                    'This PR introduces breaking changes that require ' +
                    'a MAJOR version bump.\n\n' +
                    'Please:\n' +
                    '1. Update the API version to 2.0.0\n' +
                    '2. Document migration path\n' +
                    '3. Notify all API consumers'
            });
```

### 3. Breaking Change Approval Process

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Detect Change  │────▶│  Require Label  │────▶│  Team Review    │
│                 │     │                 │     │                 │
│ CI check fails  │     │ breaking-change │     │ API + Frontend  │
│ PR blocked      │     │ approved        │     │ approval needed │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                                                        │
                              ┌─────────────────────────┘
                              ▼
                       ┌─────────────────┐
                       │  Version Bump   │
                       │  & Merge        │
                       └─────────────────┘
```

## Client Regeneration Cadence

### Automated Regeneration Triggers

| Event | Action | Frequency |
|-------|--------|-----------|
| API deployment (staging) | Regenerate + test | On every deploy |
| API deployment (production) | Regenerate + tag | On every deploy |
| Scheduled check | Verify sync | Daily at 02:00 UTC |
| Manual trigger | Force regeneration | On demand |

### Regeneration Schedule

```yaml
# .github/workflows/regenerate-clients.yml
name: Regenerate API Clients

on:
  repository_dispatch:
    types: [api-deployed]
  schedule:
    - cron: '0 2 * * *'  # Daily at 02:00 UTC
  workflow_dispatch:

jobs:
  regenerate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Bun
        uses: oven-sh/setup-bun@v1

      - name: Install dependencies
        run: bun install

      - name: Fetch latest specs
        run: |
          mkdir -p packages/api-client/specs
          curl -o packages/api-client/specs/backend.json \
            "${{ secrets.BACKEND_API_URL }}/openapi.json"
          curl -o packages/api-client/specs/ai.json \
            "${{ secrets.AI_API_URL }}/openapi.json"

      - name: Generate clients
        run: |
          cd packages/api-client
          bun run generate

      - name: Run type check
        run: |
          cd packages/api-client
          bun run typecheck

      - name: Create Pull Request
        uses: peter-evans/create-pull-request@v6
        with:
          token: ${{ secrets.GITHUB_TOKEN }}
          commit-message: 'chore(api-client): regenerate from OpenAPI specs'
          title: 'chore(api-client): regenerate from latest API specs'
          body: |
            ## API Client Regeneration
            
            Automated regeneration of API clients from latest OpenAPI specifications.
            
            ### Changes
            - Backend API: ${{ steps.specs.outputs.backend_version }}
            - AI API: ${{ steps.specs.outputs.ai_version }}
            
            ### Verification
            - [ ] Type check passed
            - [ ] Breaking change review completed
            - [ ] Staging tests passed
          branch: chore/regenerate-api-clients
          delete-branch: true
```

### Version Bump Automation

```typescript
// scripts/bump-version.ts
import { readFileSync, writeFileSync } from 'fs';

interface BumpOptions {
  type: 'major' | 'minor' | 'patch';
}

function bumpVersion(options: BumpOptions): void {
  const packageJson = JSON.parse(
    readFileSync('package.json', 'utf-8')
  );

  const [major, minor, patch] = packageJson.version.split('.').map(Number);

  switch (options.type) {
    case 'major':
      packageJson.version = `${major + 1}.0.0`;
      break;
    case 'minor':
      packageJson.version = `${major}.${minor + 1}.0`;
      break;
    case 'patch':
      packageJson.version = `${major}.${minor}.${patch + 1}`;
      break;
  }

  writeFileSync('package.json', JSON.stringify(packageJson, null, 2) + '\n');
  console.log(`Version bumped to ${packageJson.version}`);
}

// Usage
const hasBreakingChanges = process.env.BREAKING_CHANGES === 'true';
const hasNewFeatures = process.env.NEW_FEATURES === 'true';

if (hasBreakingChanges) {
  bumpVersion({ type: 'major' });
} else if (hasNewFeatures) {
  bumpVersion({ type: 'minor' });
} else {
  bumpVersion({ type: 'patch' });
}
```

## API Deprecation Policy

### Deprecation Timeline

| Stage | Duration | Notice Required |
|-------|----------|-----------------|
| Announcement | 0 days | Deprecation notice in docs |
| Sunset period | 90 days | Warning headers in responses |
| Brownout period | 7 days | Intermittent failures (503) |
| Retirement | - | Complete removal |

### Deprecation Headers

```http
HTTP/1.1 200 OK
Deprecation: Sun, 01 Jun 2026 00:00:00 GMT
Sunset: Sun, 01 Sep 2026 00:00:00 GMT
Link: </docs/migration/v2>; rel="successor-version"
Warning: 299 - "This endpoint will be removed on 2026-09-01"
```

### Client Deprecation Handling

```typescript
// lib/api/deprecation-handler.ts
interface DeprecationNotice {
  endpoint: string;
  deprecationDate: Date;
  sunsetDate: Date;
  migrationUrl?: string;
}

export function handleDeprecationHeaders(
  response: Response
): DeprecationNotice | null {
  const deprecation = response.headers.get('Deprecation');
  const sunset = response.headers.get('Sunset');
  const link = response.headers.get('Link');

  if (!deprecation) return null;

  const notice: DeprecationNotice = {
    endpoint: response.url,
    deprecationDate: new Date(deprecation),
    sunsetDate: sunset ? new Date(sunset) : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    migrationUrl: link?.match(/<([^>]+)>;\s*rel="successor-version"/)?.[1],
  };

  // Log to monitoring
  console.warn(`Deprecated API usage: ${notice.endpoint}`, notice);

  return notice;
}
```

## Migration Guides

### Major Version Migration Template

```markdown
# Migration Guide: v1.x to v2.x

## Breaking Changes

### 1. Patient Endpoint Response Format
**Before:**
\`\`\`json
{
  "id": "123",
  "name": "John Doe"
}
\`\`\`

**After:**
\`\`\`json
{
  "id": "123",
  "fullName": "John Doe",
  "nameParts": {
    "first": "John",
    "last": "Doe"
  }
}
\`\`\`

**Migration:**
\`\`\`typescript
// Before
const patientName = response.name;

// After
const patientName = response.fullName;
// or
const patientName = `${response.nameParts.first} ${response.nameParts.last}`;
\`\`\`

### 2. Required Parameters
The `includeHistory` parameter is now required for `/patients/{id}/records`.

**Migration:**
\`\`\`typescript
// Before
GET /patients/123/records

// After
GET /patients/123/records?includeHistory=false
\`\`\`

## Timeline
- v1.x support ends: 2026-09-01
- v2.x available since: 2026-06-01

## Support
Contact api-support@khanect.health for migration assistance.
```

## Communication Channels

| Channel | Purpose | Audience |
|---------|---------|----------|
| #api-announcements | Breaking changes, deprecations | All developers |
| #api-support | Integration help | Frontend teams |
| API Changelog | Detailed change log | External consumers |
| Email alerts | Critical security updates | API consumers |

---

## References

- [Semantic Versioning 2.0.0](https://semver.org/)
- [OpenAPI Diff](https://github.com/OpenAPITools/openapi-diff)
- [RFC 8594: Sunset Header](https://tools.ietf.org/html/rfc8594)
- [Khanect API Standards](../../docs/api/VERSIONING.md)
