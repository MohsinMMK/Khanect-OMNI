# Phase 08: Multi-Hospital Network & Referrals

**Goal:** Scale the platform from a single-hospital instance to a true multi-hospital network with cross-facility referrals and consolidated dashboards.

**Requirements (from ROADMAP):**
- NET-01: Cross-hospital patient referral with medical summary transfer
- NET-02: Consolidated multi-hospital admin dashboard (occupancy, revenue, satisfaction)
- NET-03: Cross-hospital teleconsultation booking from mobile app

**Success Criteria:**
1. Provider at Hospital A can refer a patient to Hospital B; receiving hospital gets referral with full medical summary.
2. Platform admin can view consolidated dashboard comparing occupancy, revenue, and patient satisfaction across all network hospitals.
3. Patient can book teleconsultation with specialist at any network hospital from mobile app.

**Scope:**
- New `referrals` service (or extend existing)
- New `network` analytics endpoints
- Data layer contracts, hooks, server functions
- Frontend: referral creation UI, multi-hospital dashboard, cross-hospital booking flow

**Exclusions:**
- Real-time sync between hospital databases (out of scope - use existing tenant model)
- Insurance/pre-authorization workflows for referrals (Phase 11)
