# Escalation and Safety

## Purpose

The agent system must know when not to continue. Safety rules protect against harmful inputs and prompt injection, while escalation rules ensure a human takes over when confidence, policy, or patient safety demands it.

## Status

- `Implemented`: input safety screening in `agent/safety.go`, full escalation module in `agent/escalation.go` (P0 emergency detection, explicit human request detection, low-confidence escalation, frustration tracking with 3+ consecutive failure threshold), integrated into LiveKit voice agent pipeline
- `Target`: Exotel SIP transfer for warm handoff to reception, pre-recorded emergency audio playback

## Escalation triggers

| Trigger | Detection | Threshold |
|--------|-----------|-----------|
| Low-confidence classification | intent classifier score | below `0.5` |
| Patient frustration | repeated rephrasing, explicit human request | three or more failed attempts or direct request |
| Repeated action failure | same action fails repeatedly in one session | three or more failures |
| Clinical uncertainty | unresolved medication or diagnosis uncertainty | agent returns high uncertainty |
| Billing dispute | agent cannot resolve a dispute | agent requests human handoff |
| Safety ambiguity | flagged input may be legitimate medical language | `flagged_but_uncertain` |

## Escalation targets

| Channel | Action | Target | SLA |
|--------|--------|--------|-----|
| Voice | Warm SIP transfer | Receptionist on duty | under 30 seconds |
| Chat | Urgent dashboard ticket and push notification | Receptionist or nurse | under 2 minutes |
| Clinical | Doctor review task | Assigned doctor | next available |
| Billing | Billing ticket | Billing receptionist | within 1 business day |

The orchestrator should log `session_id`, `escalation_reason`, `source_agent`, `turn_count_before_escalation`, and `correlation_id` for every escalation.

## Emergency P0 fast-path

Emergency handling is rule-based and must not depend on LLM availability.

P0 trigger phrases include chest pain, heart attack, breathing difficulty, unconsciousness, seizure, stroke, severe bleeding, poisoning, suicide, or self-harm.

Required behavior:
1. Match emergency keywords before LLM classification.
2. Skip normal agent flow entirely.
3. Play a pre-recorded emergency message in the session language.
4. Transfer the call to hospital reception through Exotel.
5. Push an urgent dashboard alert with patient details.
6. Notify the emergency contact if available.
7. Log the event in the agent audit log.
8. Do not continue with booking, billing, or other agent actions.

## Safety layers

| Layer | Control |
|------|---------|
| Input sanitization | strip control characters and normalize unicode |
| Safety screening | classify harmful, ambiguous, or disallowed content |
| System prompt isolation | prompts are stored in code, never user-editable |
| Output validation | responses must fit expected schema before return |
| Tool validation | tool calls are checked against allowed tools per agent |
| Jailbreak detection | heuristic and model-assisted detection with counters and logs |

## Safety principle

The system should fail safe. If the model is uncertain about clinical, billing, or consent-sensitive work, the preferred action is bounded refusal or human escalation, not speculative completion.
