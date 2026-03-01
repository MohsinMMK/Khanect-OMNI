# Web Client Generation Setup

**Phase:** 05 - Contract-First API Program Setup  
**Deliverable:** Client Web Configuration  
**Date:** 2026-02-27  
**Owner:** Subagent 3 (Web Client Integrator)

---

## Overview

This document outlines the web client generation setup for the Khanect Omni Health platform, enabling type-safe API consumption from the Next.js web application using OpenAPI-generated TypeScript clients.

## Tool Selection

### Primary Stack: `openapi-typescript` + `openapi-fetch`

| Tool | Purpose | Version |
|------|---------|---------|
| `openapi-typescript` | Generate TypeScript types from OpenAPI specs | ^7.6.1 |
| `openapi-fetch` | Type-safe fetch wrapper for OpenAPI operations | ^0.13.4 |

### Rationale

1. **Type Safety**: Full TypeScript inference from OpenAPI specs without runtime overhead
2. **Zero Runtime Bloat**: Lightweight wrapper around native fetch (~1KB gzipped)
3. **Standards Compliant**: Native OpenAPI 3.0/3.1 support
4. **Tree Shakable**: Only includes used operations in bundles
5. **Interceptors**: Built-in request/response interceptors for auth and tenant context
6. **Streaming Support**: Native support for streaming responses

## Monorepo Structure Configuration

### Workspace Layout

```
packages/api-client/
├── package.json
├── tsconfig.json
├── src/
│   ├── generated/           # Auto-generated from OpenAPI specs
│   │   ├── backend-api.ts   # Main backend API types
│   │   ├── ai-api.ts        # AI service API types
│   │   └── fhir-api.ts      # FHIR gateway types
│   ├── clients/             # Configured client instances
│   │   ├── backend.ts
│   │   ├── ai.ts
│   │   └── fhir.ts
│   ├── interceptors/        # Request/response interceptors
│   │   ├── tenant.ts
│   │   ├── auth.ts
│   │   └── error.ts
│   ├── hooks/               # React hooks for data fetching
│   │   ├── useApiQuery.ts
│   │   └── useApiMutation.ts
│   └── index.ts             # Public exports
├── scripts/
│   ├── generate.ts          # Main generation script
│   └── watch.ts             # Watch mode for development
└── specs/                   # OpenAPI spec cache
    ├── backend.openapi.json
    ├── ai.openapi.json
    └── fhir.openapi.json
```

### Bun Workspace Integration

**Root `bun-workspace.yaml`:**

```yaml
packages:
  - apps/*
  - packages/*
```

**Package Reference:**

```json
{
  "name": "@khanect/web",
  "dependencies": {
    "@khanect/api-client": "workspace:*"
  }
}
```

## Generation Configuration

### Script: `scripts/generate.ts`

```typescript
#!/usr/bin/env bun
import { generate } from 'openapi-typescript';
import { resolve } from 'path';
import { mkdir, writeFile } from 'fs/promises';

interface ApiSource {
  name: string;
  url: string;
  outputFile: string;
}

const API_SOURCES: ApiSource[] = [
  {
    name: 'backend',
    url: process.env.BACKEND_API_SPEC_URL || 'http://localhost:3001/api/openapi.json',
    outputFile: 'src/generated/backend-api.ts',
  },
  {
    name: 'ai',
    url: process.env.AI_API_SPEC_URL || 'http://localhost:3002/openapi.json',
    outputFile: 'src/generated/ai-api.ts',
  },
  {
    name: 'fhir',
    url: process.env.FHIR_API_SPEC_URL || 'http://localhost:3003/fhir/openapi.json',
    outputFile: 'src/generated/fhir-api.ts',
  },
];

const GENERATION_CONFIG = {
  // Add custom type transforms if needed
  transform(schemaObject) {
    // Convert date-time strings to Date objects
    if (schemaObject.format === 'date-time') {
      return {
        schema: schemaObject.nullable
          ? { type: 'string', format: 'date-time', tsType: 'Date | null' }
          : { type: 'string', format: 'date-time', tsType: 'Date' },
      };
    }
  },
  // Additional properties for output
  additionalProperties: false,
  // Support for discriminators
  discriminatedUnions: true,
};

async function generateClient(source: ApiSource): Promise<void> {
  console.log(`🔧 Generating client for ${source.name}...`);
  
  try {
    const output = await generate({
      schema: source.url,
      ...GENERATION_CONFIG,
    });

    const outputPath = resolve(import.meta.dir, '..', source.outputFile);
    await mkdir(resolve(outputPath, '..'), { recursive: true });
    await writeFile(outputPath, output, 'utf-8');
    
    console.log(`✅ Generated: ${source.outputFile}`);
  } catch (error) {
    console.error(`❌ Failed to generate ${source.name}:`, error);
    process.exit(1);
  }
}

async function main(): Promise<void> {
  console.log('🚀 Starting API client generation...\n');
  
  await Promise.all(API_SOURCES.map(generateClient));
  
  console.log('\n✨ All clients generated successfully!');
}

main();
```

### Package Scripts

```json
{
  "scripts": {
    "generate": "bun run scripts/generate.ts",
    "generate:watch": "bun run scripts/watch.ts",
    "typecheck": "tsc --noEmit",
    "build": "tsup src/index.ts --format esm,cjs --dts --clean",
    "prepublishOnly": "bun run build"
  }
}
```

## TypeScript Configuration

### `tsconfig.json`

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "moduleResolution": "bundler",
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "types": ["bun"]
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## Build Configuration

### `tsup.config.ts`

```typescript
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  splitting: false,
  sourcemap: true,
  minify: false, // Keep readable for debugging
  target: 'es2022',
  outDir: 'dist',
  external: ['openapi-fetch'],
});
```

## CI/CD Integration

### GitHub Actions: Client Generation Check

```yaml
name: API Client Generation

on:
  push:
    paths:
      - 'packages/api-client/**'
      - '.github/workflows/api-client.yml'
  pull_request:
    paths:
      - 'packages/api-client/**'

jobs:
  generate-and-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Bun
        uses: oven-sh/setup-bun@v1
        with:
          bun-version: latest
      
      - name: Install dependencies
        run: bun install
      
      - name: Generate clients
        run: |
          cd packages/api-client
          bun run generate
        env:
          BACKEND_API_SPEC_URL: ${{ secrets.BACKEND_API_SPEC_URL }}
          AI_API_SPEC_URL: ${{ secrets.AI_API_SPEC_URL }}
          FHIR_API_SPEC_URL: ${{ secrets.FHIR_API_SPEC_URL }}
      
      - name: Type check
        run: |
          cd packages/api-client
          bun run typecheck
      
      - name: Check for uncommitted changes
        run: |
          if [[ -n $(git status --porcelain packages/api-client/src/generated) ]]; then
            echo "::error::Generated files are out of date. Run 'bun run generate' and commit changes."
            git diff --stat packages/api-client/src/generated
            exit 1
          fi
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `BACKEND_API_SPEC_URL` | Yes | URL to backend OpenAPI spec |
| `AI_API_SPEC_URL` | Yes | URL to AI service OpenAPI spec |
| `FHIR_API_SPEC_URL` | Yes | URL to FHIR gateway OpenAPI spec |
| `NEXT_PUBLIC_API_URL` | Runtime | Base URL for API calls |
| `NEXT_PUBLIC_API_VERSION` | Runtime | API version for requests |

## Generated File Headers

Each generated file includes an auto-generated header:

```typescript
/**
 * @generated by openapi-typescript
 * @version 1.2.3
 * @source http://api.khanect.health/openapi.json
 * @generated-at 2026-02-27T10:00:00.000Z
 * 
 * DO NOT EDIT MANUALLY
 * This file is automatically generated. Run `bun run generate` to update.
 */
```

## Best Practices

### 1. Never Edit Generated Files
- Always regenerate from OpenAPI specs
- Use custom transforms in generation config
- Extend generated types in separate files if needed

### 2. Version Control Strategy
- Commit generated files for reproducible builds
- Use `.gitattributes` to hide diffs in PRs:
  ```
  packages/api-client/src/generated/*.ts linguist-generated=true
  ```

### 3. Development Workflow
- Run `bun run generate:watch` during development
- CI validates generated files match specs
- Breaking changes require explicit approval

### 4. Performance Considerations
- Generated types are zero-runtime-cost
- `openapi-fetch` is tree-shakeable
- Lazy load API clients for code splitting

## Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| `Cannot find module` errors | Missing generation | Run `bun run generate` |
| Type mismatches | Stale generated files | Regenerate after API changes |
| Circular dependencies | Complex schemas | Use `$ref` resolution in config |

### Debug Mode

```typescript
// Enable debug logging
const client = createClient<paths>({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'X-Debug': 'true',
  },
});
```

---

## References

- [openapi-typescript Documentation](https://openapi-ts.dev/)
- [openapi-fetch Documentation](https://openapi-ts.dev/openapi-fetch/)
- [Khanect Omni Health - API Standards](../../docs/api/STANDARDS.md)
