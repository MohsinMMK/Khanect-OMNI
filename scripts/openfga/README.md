# OpenFGA Scripts

## `transform-model.mjs`

Generates `config/openfga/model.json` from `config/openfga/authorization-model.fga` using the official `@openfga/syntax-transformer`.

```bash
# Regenerate model.json
node scripts/openfga/transform-model.mjs

# Verify model.json is up to date (CI check)
node scripts/openfga/transform-model.mjs --check
```

### Normalization

The script removes empty `relations: {}` and `metadata: null` fields from the transformer output for a compact, deterministic JSON that matches the Go transformer style.

### Output

- UTF-8 encoded JSON
- Pretty-printed with 2-space indent
- Trailing newline

## `sync-tuples.mjs`

Syncs authorization tuples from Supabase to the OpenFGA store.

```bash
# Dry run
node scripts/openfga/sync-tuples.mjs --dry-run

# Apply (requires OPENFGA_API_TOKEN)
node scripts/openfga/sync-tuples.mjs
```

**Note:** This script depends on `@supabase/supabase-js`. Install at root (or wherever you run from):
```bash
pnpm add -Dw @supabase/supabase-js
```

## `transition-mode.mjs`

Transitions OpenFGA authorization from shadow to enforce mode.

```bash
node scripts/openfga/transition-mode.mjs --mode=enforce
```
