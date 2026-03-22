# Model Governance

## Purpose

Model behavior is treated as a governed dependency. Each agent has a recommended model, a fallback, pinned versions, versioned prompts, and quality gates before rollout.

## Implemented model registry

The actual model selection is in `agent/genkit.go`. Each agent has a preferred provider, with automatic fallback to the other if the preferred provider's API key is not available.

| Agent | Preferred Provider | Default Model | Fallback Provider | Env Override |
|-------|-------------------|---------------|-------------------|-------------|
| Triage (`triage_agent`) | Anthropic | `anthropic/claude-3-7-sonnet-20250219` | Google (`googleai/gemini-2.5-flash`) | `AI_MODEL_TRIAGE_*` |
| Booking (`booking_agent`) | Google | `googleai/gemini-2.5-flash` | Anthropic | `AI_MODEL_BOOKING_*` |
| Clinical (`clinical_copilot`) | Anthropic | `anthropic/claude-3-7-sonnet-20250219` | Google | `AI_MODEL_CLINICAL_*` |
| Billing (`billing_copilot`) | Google | `googleai/gemini-2.5-flash` | Anthropic | `AI_MODEL_BILLING_*` |
| Compliance (`compliance_copilot`) | Anthropic | `anthropic/claude-3-7-sonnet-20250219` | Google | `AI_MODEL_COMPLIANCE_*` |
| Voice (`voice_agent`) | Google | `googleai/gemini-2.5-flash` | Anthropic | `AI_MODEL_VOICE_*` |

## Version pinning

Model versions are configurable per-agent via environment variables (e.g., `AI_MODEL_TRIAGE_ANTHROPIC`, `AI_MODEL_BOOKING_GOOGLE`). Global defaults can be set via `ANTHROPIC_MODEL` or `GEMINI_MODEL`. When `AI_PROVIDER_MODE=mock`, all agents use the deterministic query runtime (no live LLM calls).

## Prompt ownership

System prompts live in two places:

### Inline prompts in `agent/genkit.go`

The `systemPromptForAgent()` function provides system prompts for all agent types (`triage_agent`, `booking_agent`, `billing_copilot`, `clinical_copilot`, `compliance_copilot`, `voice_agent`). The voice agent prompt is defined in `genkit_voice_pipeline.go`.

### Versioned prompt artifacts in `agent/prompts/`

Current files:
- `triage_v1.go` — triage prompt artifact
- `booking_v1.go` — booking prompt artifact
- `escalation_v1.go` — escalation prompt artifact

Planned:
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
