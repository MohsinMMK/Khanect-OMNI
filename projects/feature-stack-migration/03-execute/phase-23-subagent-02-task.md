# Phase 23 - Subagent 02 Task: Provider Persona

**Subagent:** 02 - Provider Persona  
**Phase:** 23 - Web Persona Parity: Admin And Provider  
**Owner:** Subagent 02 (Frontend Developer)  
**Status:** Planned

---

## Objective
Migrate all provider/clinical interactions to achieve full provider persona parity.

---

## Input Context

### Current State
- Phase 22 web shell complete with new API clients
- Provider routes exist in `apps/web/src/app/(provider)/`
- Legacy provider implementation uses old API patterns

### Target State
- All provider routes use new contract clients
- Full feature parity with legacy provider
- Optimized for clinical workflows

---

## Provider Routes to Migrate

### Provider Dashboard (`/provider/dashboard`)
- [ ] Today's schedule widget
- [ ] Patient queue
- [ ] Quick stats (patients seen, pending)
- [ ] Alerts and notifications

### Patient Management (`/provider/patients/*`)
- [ ] Patient search
- [ ] Patient medical history
- [ ] Vital signs tracking
- [ ] Allergies and conditions
- [ ] Medications list

### Appointments (`/provider/appointments/*`)
- [ ] Daily schedule view
- [ ] Appointment details
- [ ] Status updates
- [ ] Patient check-in/check-out

### Clinical Notes (`/provider/notes/*`)
- [ ] SOAP notes creation
- [ ] Template management
- [ ] Previous notes view
- [ ] Dictation support

### Prescriptions (`/provider/prescriptions/*`)
- [ ] Prescription creation
- [ ] Drug database integration
- [ ] Dosage calculation
- [ ] Print/e-Prescribe

### Tasks (`/provider/tasks/*`)
- [ ] Task list
- [ ] Task creation/assignment
- [ ] Status tracking
- [ ] Priority management

### Rounds (`/provider/rounds/*`)
- [ ] Bed management view
- [ ] Round list
- [ ] Round completion tracking
- [ ] Handoff notes

---

## Output Deliverables

### Files to Create/Update
1. Update all files in `apps/web/src/app/(provider)/`
2. Update provider-specific components
3. Update provider hooks and utilities

### Evidence File
Create: `projects/feature-stack-migration/evidence/phase-23/EVID-P23-provider-persona-20260228.md`

---

## Evidence Requirements

Include in evidence file:
1. Route migration checklist (all routes with status)
2. Feature parity matrix
3. Test results for provider flows
4. Performance metrics

---

## Success Criteria
- [ ] All provider routes migrated
- [ ] Feature parity with legacy achieved
- [ ] All provider tests passing
- [ ] No regression in functionality
- [ ] Evidence file created

---

## Validation Commands
```bash
# Type check
bun run typecheck

# Provider-specific tests
bun run test:run -- --grep "provider"

# Build verification
bun run build:web
```

---

## Dependencies
- Phase 22 complete (web shell, API clients)
- Backend provider endpoints operational
- Independent of Subagent 01 (Admin)

---

## Time Estimate
5-7 days

---

*Subagent 02 Task - Phase 23*
