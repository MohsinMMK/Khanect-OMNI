# EVID-P03 Mobile Flow, Offline/Sync, And Push Inventory

> Date: 2026-02-27
>
> Owner: Owner
>
> Status: Final

## Scope
- Patient mobile and staff mobile workflow inventory.
- Offline and sync behavior mapping.
- Push token and notification dependency mapping.

## Summary
- Patient and staff core flows are mapped end-to-end.
- Offline durability gaps identified: no persistent local domain cache and no mutation queue.
- Delta-sync backend capability exists but client integration is partial.
- Staff push registration workflow is a parity gap.

## Required Carry-Forward Actions
- Add offline-safe cache and conflict strategy in mobile migration phases.
- Align push registration flows across both mobile apps.
- Add explicit mobile sync and retry acceptance checks in later phase gates.

## Source
- Subagent ID: `019c9f72-af79-7533-bf51-e86a8cd4928e`
