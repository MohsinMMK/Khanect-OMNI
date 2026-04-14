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

---

## AI Autonomy Limitations & Human-in-the-Loop

### Multi-step reliability degradation

AI agents have an estimated ~95% success rate per individual step. In multi-step workflows, reliability degrades exponentially:

| Steps | Success Rate (95% per step) |
|-------|----------------------------|
| 1 step | 95% |
| 5 steps | ~77% (0.95^5) |
| 10 steps | ~59% (0.95^10) |
| 20 steps | ~36% (0.95^20) |

This means that long "autonomous" workflows—such as planning, implementation, testing, and deployment chained together—are not reliably autonomous in practice. Human oversight is required at critical decision points.

### Policy and compliance requirements

- **GitHub policy:** "With GitHub Agentic Workflows, pull requests are never merged automatically, and humans must always review and approve."
- **Healthcare context:** All code, prompts, or configuration changes that affect patient data, clinical workflows, or billing logic require human review before deployment.
- **DPDP compliance:** Automated processing must be auditable. Every AI-generated or AI-assisted state change must have a traceable human approver.

### Language guidelines

Use qualified language when describing AI capabilities internally and externally:

| Instead of | Use |
|------------|-----|
| "autonomous" | "AI-assisted with human oversight" |
| "self-healing CI/CD" | "AI-assisted CI/CD with human review required" |
| "instantly" | "with minimal latency" or add a time estimate |
| "fully automated" | "automated with human approval required" |

### Human-in-the-Loop checklist

Before any AI-assisted change reaches production:
- [ ] A human developer has reviewed the generated code, prompt, or configuration
- [ ] The change has passed the relevant test suite (unit, integration, or smoke)
- [ ] The change has been audit-logged with the approver's identity
- [ ] For patient-facing agents: safety screening has passed with 0% bypass rate
- [ ] A rollback plan is documented in case the change causes regressions
