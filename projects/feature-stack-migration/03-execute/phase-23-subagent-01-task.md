# Phase 23 - Subagent 01 Task: Admin Persona

**Subagent:** 01 - Admin Persona  
**Phase:** 23 - Web Persona Parity: Admin And Provider  
**Owner:** Subagent 01 (Frontend Developer)  
**Status:** Planned

---

## Objective
Migrate all admin interactions route-by-route to achieve full admin persona parity.

---

## Input Context

### Current State
- Phase 22 web shell complete with new API clients
- Admin routes exist in `apps/web/src/app/(dashboard)/`
- Legacy admin implementation uses old API patterns

### Target State
- All admin routes use new contract clients
- Full feature parity with legacy admin
- Optimized for new backend services

---

## Admin Routes to Migrate

### Dashboard (`/dashboard`)
- [ ] Patient census widget
- [ ] OPD/IPD flow charts
- [ ] Patient acuity display
- [ ] Staff activity metrics
- [ ] Quick action buttons

### Patients (`/patients/*`)
- [ ] Patient list with filters
- [ ] Patient detail view
- [ ] Patient registration
- [ ] Patient search
- [ ] Document management

### Schedule (`/schedule/*`)
- [ ] Calendar view (day/week/month)
- [ ] Appointment management
- [ ] Resource scheduling
- [ ] Provider availability

### Billing (`/billing/*`)
- [ ] Invoice list
- [ ] Invoice creation/editing
- [ ] Payment tracking
- [ ] Insurance claims
- [ ] Financial reports

### Documents (`/documents/*`)
- [ ] Document list
- [ ] Upload/download
- [ ] Category management
- [ ] Access controls

### Settings (`/settings/*`)
- [ ] Tenant configuration
- [ ] User management
- [ ] Role/permission management
- [ ] Integration settings

### Analytics (`/analytics/*`)
- [ ] Dashboard metrics
- [ ] Report generation
- [ ] Data visualization
- [ ] Export functionality

---

## Output Deliverables

### Files to Create/Update
1. Update all files in `apps/web/src/app/(dashboard)/`
2. Update admin-specific components
3. Update admin hooks and utilities

### Evidence File
Create: `projects/feature-stack-migration/evidence/phase-23/EVID-P23-admin-persona-20260228.md`

---

## Evidence Requirements

Include in evidence file:
1. Route migration checklist (all routes with status)
2. Feature parity matrix
3. Test results for admin flows
4. Performance metrics

---

## Success Criteria
- [ ] All admin routes migrated
- [ ] Feature parity with legacy achieved
- [ ] All admin tests passing
- [ ] No regression in functionality
- [ ] Evidence file created

---

## Validation Commands
```bash
# Type check
bun run typecheck

# Admin-specific tests
bun run test:run -- --grep "admin"

# Build verification
bun run build:web
```

---

## Dependencies
- Phase 22 complete (web shell, API clients)
- Backend admin endpoints operational

---

## Time Estimate
5-7 days

---

*Subagent 01 Task - Phase 23*
