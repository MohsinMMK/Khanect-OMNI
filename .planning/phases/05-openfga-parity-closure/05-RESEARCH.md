# Phase 5 Research

## Summary

The live OpenFGA rollout risk had shifted from missing infrastructure to caller-surface drift:

- mobile schedule mutations allowed roles that the policy would deny
- admin schedule update lacked the same ownership context as the mobile path
- the security docs still implied broader OpenFGA coverage than the live routers actually enforce

## Key Findings

1. `apps/mobile-patient` actively uses mobile schedule create and cancel flows, so patient self-booking is a real runtime path, not dead code.
2. `fulfillment` and facilities-family roles were only needed on the mobile schedule list surface, not on create/update/status mutations.
3. Secondary schedule handlers are not referenced from the current tRPC router tree, but they still duplicated parity-sensitive authorization code.
4. Patient self-read/edit remains service-level capability, but there is still no active patient-role tRPC route that exposes it.

## Implementation Direction

- narrow mobile schedule mutations to the actual intended role set
- share appointment authorization context resolution across routers, services, and duplicate handlers
- support patient self-booking at the tuple-target level rather than pretending the old tenant-scoped booking tuple was sufficient
- update docs to treat upload status and schedule lists as intentional non-OpenFGA surfaces until later work changes that
