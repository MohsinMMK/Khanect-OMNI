# Project: Patient Consent Management
Last Updated: 2026-02-26


> **GSD + Carl Hybrid Workflow Demo**

## Status

| Phase | Status | Date |
|-------|--------|------|
| 01-Discuss | ✅ COMPLETE | 2026-02-23 |
| 02-Plan | ⏳ IN PROGRESS | - |
| 03-Execute | ⬜ PENDING | - |
| 04-Verify | ⬜ PENDING | - |

## Quick Links

- [Requirements](01-discuss/requirements.md)
- [Compliance Review](01-discuss/compliance-review.md)
- [Architecture](02-plan/architecture.md)

## Carl Skills Assigned

| Component | Skill | Worktree | Status |
|-----------|-------|----------|--------|
| FHIR API | superpowers | backend | Waiting for Plan approval |
| Signature UI | superdesign | shared-ui | Waiting for Plan approval |
| Mobile Screen | frontend-design | mobile-app | Waiting for Plan approval |

## Workflow

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Discuss │───▶│   Plan   │───▶│  Execute │───▶│  Verify  │
│  ✅ Done │    │ ⏳ Active │    │ ⬜ Queue │    │ ⬜ Queue │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
     │                │               │               │
     ▼                ▼               ▼               ▼
  Requirements   Architecture    Carl Skills     Security
  Compliance     Worktrees       Workflows       Testing
  Skill IDs      Security        Checkpoints     Sign-off
```

## Next Actions

1. [ ] Complete architecture document
2. [ ] Security team review
3. [ ] Initialize Carl worktrees
4. [ ] Approve for Execute phase

---

**Template**: Copy from `projects/_template/`

