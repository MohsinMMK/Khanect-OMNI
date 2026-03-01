# EVID-P28 Web Build Chart Warning Follow-up (2026-02-28)

**Phase:** 28  
**Date:** 2026-02-28  
**Scope:** Follow-up ticket and verification note for non-fatal web build chart warning

## Command Executed
- `bun run --filter @khanect/web build`

## Result
- Build status: PASS (exit code 0)
- Warning still present:
  - `The width(-1) and height(-1) of chart should be greater than 0`

## Attempted Mitigation
- Added `minWidth/minHeight` to `ResponsiveContainer` usages in chart components.
- Re-ran build: warning still present.
- Reverted no-effect patch.

## Disposition
- Non-blocking for current runtime gate status.
- Tracked with focused follow-up ticket:
  - `../../docs/TICKET-P28-WEB-CHART-WARNING-20260228.md`
