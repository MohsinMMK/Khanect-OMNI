# EVID-P04 Trust Boundaries And Data-Flow Controls

> Date: 2026-02-27
>
> Owner: Owner
>
> Status: Final

## Boundary Set
- TB-01 client device boundary.
- TB-02 edge/proxy boundary.
- TB-03 API runtime boundary.
- TB-04 data plane (Postgres/storage) boundary.
- TB-05 privileged service boundary.
- TB-06 external interoperability boundary.
- TB-07 observability boundary.

## Key Controls
- Server-side auth and role checks at ingress and route level.
- Tenant isolation enforced by API policy and DB RLS.
- Consent-gated ABDM/FHIR access for sensitive record exchange.
- PHI/PII redaction and coded observability output baseline.
- Service-role write paths constrained to backend-only contexts.

## ADR Recommendations Captured
- Durable compliance logging.
- Centralized authz policy enforcement.
- Role-scoped sync payload minimization.
- Canonical identity/tenant schema contract.
- Hardened external exchange gateway.
- PHI-safe telemetry contract.

## Source
- Subagent ID: `019c9f94-18ba-7200-b4e3-a7f2bb4535e1`
