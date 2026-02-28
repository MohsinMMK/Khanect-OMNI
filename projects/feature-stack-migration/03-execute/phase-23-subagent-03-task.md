# Phase 23 - Subagent 03 Task: AI Copilot Integration

**Subagent:** 03 - AI Copilot Integration  
**Phase:** 23 - Web Persona Parity: Admin And Provider  
**Owner:** Subagent 03 (AI Integration Developer)  
**Status:** Planned

---

## Objective
Wire copilot interactions into provider and admin surfaces.

---

## Input Context

### Current State
- Phase 19-21: AI Platform complete with 5 agents
- FastAPI service running at `/api/ai/*`
- Phase 22-23: Admin and Provider surfaces being built

### Target State
- AI copilots integrated into relevant UI surfaces
- Real-time assistance for clinical and administrative tasks
- Seamless UX for AI interactions

---

## AI Agents to Integrate

### Triage Copilot (Provider)
- [ ] Integration in patient intake flow
- [ ] Symptom analysis display
- [ ] Priority suggestion UI
- [ ] Confidence scoring display

### Booking Copilot (Admin/Provider)
- [ ] Appointment scheduling assistance
- [ ] Availability optimization
- [ ] Conflict resolution suggestions
- [ ] Patient preference learning

### Billing Copilot (Admin)
- [ ] Invoice generation assistance
- [ ] Coding suggestions
- [ ] Claim validation
- [ ] Revenue optimization hints

### Clinical Copilot (Provider)
- [ ] Clinical decision support
- [ ] Drug interaction alerts
- [ ] Protocol suggestions
- [ ] Evidence-based recommendations

### Compliance Copilot (Both)
- [ ] Documentation compliance checks
- [ ] Regulatory requirement alerts
- [ ] Audit trail assistance
- [ ] Consent management

---

## Integration Points

### UI Components
1. `apps/web/src/components/ai/CopilotPanel.tsx` - Side panel for AI chat
2. `apps/web/src/components/ai/CopilotButton.tsx` - Floating action button
3. `apps/web/src/components/ai/SuggestionCard.tsx` - Inline suggestions
4. `apps/web/src/components/ai/ConfidenceBadge.tsx` - Confidence indicators

### Hooks
1. `apps/web/src/hooks/useCopilot.ts` - Main copilot hook
2. `apps/web/src/hooks/useTriage.ts` - Triage-specific
3. `apps/web/src/hooks/useBookingAI.ts` - Booking-specific

### API Client
Extend API client with AI endpoints:
- `POST /api/ai/triage` - Triage assistance
- `POST /api/ai/booking` - Booking assistance
- `POST /api/ai/billing` - Billing assistance
- `POST /api/ai/clinical` - Clinical assistance
- `POST /api/ai/compliance` - Compliance checks

---

## Output Deliverables

### Files to Create
1. `apps/web/src/components/ai/` - AI component directory
2. `apps/web/src/hooks/useCopilot.ts` - Copilot hook
3. `apps/web/src/lib/api/ai.ts` - AI API client
4. `apps/web/src/types/ai.ts` - AI types

### Evidence File
Create: `projects/feature-stack-migration/evidence/phase-23/EVID-P23-ai-copilot-20260228.md`

---

## Evidence Requirements

Include in evidence file:
1. Integration points documented
2. Test results for AI flows
3. Performance metrics (latency, accuracy)
4. User interaction examples

---

## Success Criteria
- [ ] All 5 copilots integrated
- [ ] UI components functional
- [ ] API communication working
- [ ] Error handling for AI failures
- [ ] Evidence file created

---

## Validation Commands
```bash
# Type check
bun run typecheck

# AI component tests
bun run test:run -- --grep "copilot"

# Build verification
bun run build:web
```

---

## Dependencies
- AI service operational (Phases 19-21)
- Subagent 01 and 02 progress (for UI surfaces)

---

## Time Estimate
3-4 days

---

*Subagent 03 Task - Phase 23*
