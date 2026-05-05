# DS-006: Remove Shadow Classes

## Status: ✅ Complete

### Step 1: Remove unused CSS utility classes from globals.css
**Status:** ✅ Complete
- [x] Remove `.card-minimal`
- [x] Remove `.sidebar-gel-shade`
- [x] Remove `.sidebar-tab-gel`

### Step 2: Replace shadow classes in statistics route
**Status:** ✅ Complete
- [x] Replace `hover-lift` in statistics.lazy.tsx

### Step 3: Replace shadow classes in provider route
**Status:** ✅ Complete
- [x] Replace `shadow-soft` usages
- [x] Replace `shadow-elevated` usages
- [x] Remove `hover:-translate-y-0.5 hover:shadow-elevated` patterns

### Step 4: Verify zero remaining shadow references
**Status:** ✅ Complete
- [x] grep confirms zero results

## Discoveries

| # | Discovery | Impact |
|---|-----------|--------|
