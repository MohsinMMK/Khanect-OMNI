# Agent / LiveKit Test Additions

## Added

### LiveKit token claims

Updated:

- `services/backend/agent/voice_gateway_test.go`

Expanded token tests to decode JWT claims and verify:

- client token issuer is API key
- client token subject is caller identity
- client token grants room join for requested room
- client token does not grant room admin
- client token TTL is ~10 minutes
- agent token issuer is API key
- agent token subject is `voice-agent`
- agent token grants room join + room admin for requested room
- agent token TTL is ~15 minutes

### Voice pipeline safe fallback

Added:

- `services/backend/agent/genkit_voice_pipeline_test.go`

New test verifies generation provider error returns safe fallback response and does not leak internal/provider error text.

## Verification

```bash
cd services/backend && encore test ./agent
```

Result:

```text
ok  	backend/agent	6.961s
```
