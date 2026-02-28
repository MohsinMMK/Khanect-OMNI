# EVID-P28 Runtime Verification Rerun (2026-02-28)

**Phase:** 28  
**Date:** 2026-02-28  
**Executed From:** D:\Khanect OMNI

## Command List
1. un run --filter @khanect/web typecheck
2. un run --filter @khanect/web test:run
3. un run --filter @khanect/web build
4. un run --filter @khanect/mobile-patient typecheck
5. un run --filter @khanect/mobile-staff typecheck

## Outcomes
| Command | Outcome | Short Output Summary |
|---------|---------|----------------------|
| un run --filter @khanect/web typecheck | PASS | Exited with code 0 |
| un run --filter @khanect/web test:run | PASS | 12 passed files, 181 passed tests, exited with code 0 |
| un run --filter @khanect/web build | PASS | Build completed; compiled and generated static pages; exited with code 0 |
| un run --filter @khanect/mobile-patient typecheck | PASS | Exited with code 0 |
| un run --filter @khanect/mobile-staff typecheck | PASS | Exited with code 0 |

## Notes
- Web build emitted a non-fatal chart sizing warning during SSG (width(-1)/height(-1)).
- No blocking runtime failures in this rerun.

## Disposition
- Runtime rerun completed: **5 PASS / 0 FAIL / 0 BLOCKED**.
- This rerun supersedes the earlier refresh-failure state for current gate reporting.
