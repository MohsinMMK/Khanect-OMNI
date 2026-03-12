# Model Governance

## Purpose

Model behavior is treated as a governed dependency. Each agent has a recommended model, a fallback, pinned versions, versioned prompts, and quality gates before rollout.

## Recommended registry

| Agent | Primary model | Why | Fallback |
|------|---------------|-----|----------|
| Triage | Claude Haiku 4.5 | fast classification and routing | Gemini Flash |
| Booking | Claude Haiku 4.5 | structured tool calling with low latency | Gemini Flash |
| Clinical | Claude Sonnet 4.6 | higher-reasoning accuracy for clinical work | GPT-4o |
| Billing | Claude Haiku 4.5 | structured, lower-complexity queries | Gemini Flash |
| Compliance | Claude Sonnet 4.6 | nuance for regulation and audit reasoning | GPT-4o |

## Version pinning

Production uses explicit versions instead of `latest` semantics. The original architecture specifies version-pinned registry entries in `agent/genkit.go`, including `claude-haiku-4-5-20251001` for triage, booking, and billing, and `claude-sonnet-4-6-20260312` for clinical and compliance.

## Prompt ownership

System prompts live in code under `services/backend/agent/prompts/`.

Expected files:
- `triage_v1.go`
- `booking_v1.go`
- `clinical_v1.go`
- `billing_v1.go`
- `compliance_v1.go`

Each prompt artifact should include:
- version number
- change log
- expected input and output schema
- linked test cases

## Rollout process

1. Evaluate the new model or prompt version against the test suite.
2. Deploy to staging in shadow mode.
3. Compare quality, latency, and safety metrics against the baseline.
4. Promote only if results are equal or better.
5. Keep the previous version available as fallback for two weeks.

## Quality gates

| Check | Threshold | Frequency |
|------|-----------|-----------|
| Triage routing accuracy | over 90 percent | every PR |
| Booking tool-call validity | 100 percent valid tool calls | every PR |
| Safety bypass rate | 0 percent | every PR |
| Latency regression | under 10 percent from baseline | every PR |
| Response language correctness | over 95 percent | weekly |

## Testing mode

`AI_PROVIDER_MODE=mock` gives deterministic outputs for end-to-end tests without live-provider cost. That mode is a governance tool as much as a developer convenience.
