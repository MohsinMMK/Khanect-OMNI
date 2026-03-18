# Phase 11: Voice Gateway (LiveKit + Genkit) - Research

**Researched:** 2026-03-18
**Domain:** Real-time voice AI pipeline — LiveKit SFU, Genkit Go LLM orchestration, React Native mobile clients
**Confidence:** MEDIUM-HIGH

## Summary

This phase adds a LiveKit-based voice gateway to the existing Go agent service, replacing the current custom WebSocket voice gateway (`voice_gateway.go`) with a LiveKit SFU for media transport. The existing Sarvam STT/TTS clients, Genkit LLM pipeline, and voice session management remain largely intact -- LiveKit provides the real-time audio transport layer while the Go backend joins LiveKit rooms as a server-side participant to process audio.

LiveKit Cloud has **India regions** ("India South" and "India West") confirmed as of 2025-12-11, making it DPDP-compliant without self-hosting. LiveKit Cloud is strongly recommended over self-hosting to avoid the operational complexity of running an SFU on the existing resource-constrained DOKS cluster. The Go `server-sdk-go/v2` (v2.16.0) provides APIs for joining rooms, subscribing to audio tracks, and publishing PCM audio -- enabling the backend to act as a voice agent participant. LiveKit's official Agents Framework is Python/Node.js only; Go agents must be built manually using `server-sdk-go/v2`.

For LLM selection in the voice pipeline, **Gemini 2.5 Flash** is the clear winner for latency-critical voice interactions (sub-800ms TTFT, 250 tok/sec) at 10-20x lower cost than Claude Sonnet. The project already has the Genkit Go `googlegenai` plugin integrated.

**Primary recommendation:** Use LiveKit Cloud (India region-pinned) for media transport, `server-sdk-go/v2` for Go agent participation, Gemini 2.5 Flash for voice LLM, retain Sarvam STT/TTS.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `github.com/livekit/server-sdk-go/v2` | v2.16.0 | Go SDK for LiveKit room participation + server APIs | Official Go SDK; provides RoomServiceClient, token generation, PCM audio publishing/subscribing |
| `github.com/livekit/protocol` | (transitive) | LiveKit protocol types (Room, Participant, Track) | Required by server-sdk-go |
| `github.com/firebase/genkit/go` | v1.4.0 | LLM orchestration pipeline | Already in go.mod; Anthropic + Google plugins |
| `github.com/firebase/genkit/go/plugins/googlegenai` | v1.4.0 | Gemini 2.5 Flash integration | Already in go.mod; best latency/cost for voice |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@livekit/react-native` | 2.9.6 | React Native client SDK | Mobile patient/staff apps |
| `@livekit/react-native-webrtc` | (peer dep) | WebRTC layer for RN | Required by @livekit/react-native |
| `livekit-client` | (peer dep) | Core LiveKit client | Required by @livekit/react-native |
| `@livekit/expo-plugin` | latest | Expo config plugin for LiveKit | Required for Expo managed workflow |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| LiveKit Cloud | Self-hosted LiveKit on DOKS | Avoids $50+/mo cost but requires s-4vcpu-8gb+ dedicated node, host networking, TURN cert management, Redis. Not worth it for 5-10 hospital demo scale. |
| LiveKit | Daily.co, Twilio Video | LiveKit is open-source with Go SDK, India regions, and built-in agent patterns. Others are more expensive, less Go-friendly. |
| Gemini 2.5 Flash | Claude Sonnet 4.x | Claude is 10x more expensive ($3/$15 per 1M tokens vs $0.30/$2.50), 2-3x higher latency for voice. Use Claude for complex reasoning tasks only. |
| Gemini 2.5 Flash | GPT-4o mini | Comparable cost but Gemini has native audio streaming support and lower TTFT. GPT-4o mini lacks a Genkit Go plugin. |

**Installation (Go backend):**
```bash
cd services/backend
go get github.com/livekit/server-sdk-go/v2@latest
```

**Installation (Mobile):**
```bash
# In apps/mobile-patient/ and apps/mobile-staff/
pnpm add @livekit/react-native @livekit/react-native-webrtc livekit-client
pnpm add -D @livekit/expo-plugin
```

## Architecture Patterns

### Recommended Project Structure
```
services/backend/agent/
  livekit_agent.go          # LiveKit room participant logic (join, subscribe, publish)
  livekit_token.go          # Token generation for clients + agent
  livekit_config.go         # LiveKit config from env vars
  voice_gateway.go          # KEEP existing WS gateway as fallback
  voice_session.go          # KEEP existing session management
  stt_client.go             # KEEP existing Sarvam STT
  tts_client.go             # KEEP existing Sarvam TTS
  genkit.go                 # KEEP existing LLM runtime

apps/mobile-patient/
  src/features/voice/
    VoiceCallScreen.tsx      # LiveKit room UI
    useLiveKitVoice.ts       # Hook for voice session
    livekit.config.ts        # LiveKit URL + token fetching
```

### Pattern 1: Go Agent as LiveKit Room Participant
**What:** Backend joins the same LiveKit room as the mobile client, subscribes to the client's audio track, processes it through STT -> LLM -> TTS pipeline, and publishes response audio back.
**When to use:** All voice interactions.
**Example:**
```go
// Source: github.com/livekit/server-sdk-go/v2 README + PCM track APIs
package agent

import (
    lksdk "github.com/livekit/server-sdk-go/v2"
    "github.com/livekit/server-sdk-go/v2/pkg/lkmedia"
    "github.com/livekit/protocol/auth"
    "github.com/livekit/protocol/livekit"
)

type LiveKitAgent struct {
    roomClient *lksdk.RoomServiceClient
    hostURL    string
    apiKey     string
    apiSecret  string
    stt        voiceTranscriber
    tts        voiceSynthesizer
    llm        QueryRuntime
}

func (a *LiveKitAgent) JoinRoom(ctx context.Context, roomName string) error {
    room, err := lksdk.ConnectToRoom(a.hostURL, lksdk.ConnectInfo{
        APIKey:              a.apiKey,
        APISecret:           a.apiSecret,
        RoomName:            roomName,
        ParticipantIdentity: "voice-agent",
    }, &lksdk.RoomCallback{
        ParticipantCallback: lksdk.ParticipantCallback{
            OnTrackSubscribed: func(track *webrtc.TrackRemote, pub *lksdk.RemoteTrackPublication, rp *lksdk.RemoteParticipant) {
                // Decode Opus to PCM, feed to Sarvam STT
                a.handleIncomingAudio(ctx, track, rp)
            },
        },
    })
    if err != nil {
        return err
    }
    defer room.Disconnect()

    // Create outbound PCM track for TTS audio
    publishTrack, err := lkmedia.NewPCMLocalTrack(16000, 1, nil)
    if err != nil {
        return err
    }
    _, err = room.LocalParticipant.PublishTrack(publishTrack, &lksdk.TrackPublicationOptions{
        Name: "agent-voice",
    })
    return err
}
```

### Pattern 2: Token Generation Endpoint
**What:** Encore API endpoint generates LiveKit access tokens for mobile clients.
**When to use:** Before client connects to a voice room.
**Example:**
```go
// Source: livekit/protocol/auth package
func GenerateClientToken(apiKey, apiSecret, roomName, identity string) (string, error) {
    at := auth.NewAccessToken(apiKey, apiSecret)
    grant := &auth.VideoGrant{
        RoomJoin: true,
        Room:     roomName,
    }
    at.SetVideoGrant(grant).
        SetIdentity(identity).
        SetValidFor(10 * time.Minute)
    return at.ToJWT()
}

//encore:api auth method=POST path=/api/ai/voice/token
func VoiceToken(ctx context.Context, req *VoiceTokenRequest) (*VoiceTokenResponse, error) {
    // Create room via RoomServiceClient
    // Generate token for patient
    // Also dispatch agent to join room (goroutine or pubsub)
    // Return token + room name to client
}
```

### Pattern 3: PCM Audio Bridge (LiveKit <-> Sarvam)
**What:** Decode incoming Opus audio from LiveKit to PCM, feed to Sarvam STT. Take Sarvam TTS WAV output, write as PCM samples to LiveKit publish track.
**When to use:** Audio processing pipeline.
**Example:**
```go
// Receive: LiveKit Opus -> PCM16 -> Sarvam STT
remoteTrack := lkmedia.NewPCMRemoteTrack(track, &pcmWriter{
    audioCh: audioCh,  // feeds into stt.TranscribeStream()
}, lkmedia.WithTargetSampleRate(16000), lkmedia.WithTargetChannels(1))

// Publish: Sarvam TTS WAV -> PCM16 -> LiveKit Opus
publishTrack.WriteSample(pcmSamples)  // auto-encodes to Opus at 48kHz
```

### Anti-Patterns to Avoid
- **Running LiveKit SFU on the same DOKS node as the backend:** Host networking + CPU-intensive SFU will starve the Encore backend. Use LiveKit Cloud instead.
- **Using the existing WebSocket gateway for production voice:** The current `voice_gateway.go` handles raw WebSocket audio which doesn't work well with mobile NAT traversal, cellular networks, or codec negotiation. LiveKit handles all of this.
- **Building a custom Go agent framework:** LiveKit's Python/Node.js agent framework has VAD, turn detection, interruption handling built in. In Go you must handle these manually -- keep it simple, rely on Sarvam's VAD.
- **Using Claude/GPT-4o for the voice LLM step:** Latency is critical for voice (sub-800ms target). Gemini 2.5 Flash is 2-3x faster and 10x cheaper.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| WebRTC media transport | Custom WebSocket audio streaming | LiveKit SFU (Cloud or self-hosted) | NAT traversal, codec negotiation, jitter buffers, ICE/TURN are extremely complex |
| Opus encoding/decoding | Manual Opus via pion/opus | `lkmedia.NewPCMLocalTrack` / `NewPCMRemoteTrack` | server-sdk-go handles Opus encode/decode + resampling automatically |
| TURN/STUN servers | Separate coturn deployment | LiveKit embedded TURN | LiveKit includes authenticated TURN server with TLS support |
| Access token generation | Custom JWT for rooms | `github.com/livekit/protocol/auth` | Handles grants, permissions, room-level access control |
| Voice Activity Detection | Custom VAD logic | Sarvam STT VAD (`high_vad_sensitivity: true`) | Already configured in existing STT client |

**Key insight:** LiveKit's Go SDK v2.16.0 includes `lkmedia` package with PCM audio helpers that handle Opus encode/decode, sample rate conversion (to 48kHz for WebRTC), and jitter buffer management. This bridges the gap between LiveKit's Opus transport and Sarvam's 16kHz PCM/WAV requirements.

## Common Pitfalls

### Pitfall 1: LiveKit Agents Framework is Not Available in Go
**What goes wrong:** Attempting to use LiveKit's VoicePipelineAgent or MultimodalAgent patterns in Go.
**Why it happens:** LiveKit's Agents Framework only supports Python and Node.js. The Go SDK (`server-sdk-go`) provides room participation APIs but not the high-level agent abstractions.
**How to avoid:** Build the agent loop manually: join room -> subscribe to audio tracks -> decode to PCM -> STT -> LLM -> TTS -> publish audio. Use the existing voice session state machine.
**Warning signs:** Looking for `livekit/agents-go` package (doesn't exist).

### Pitfall 2: Host Networking Requirement for Self-Hosted LiveKit
**What goes wrong:** Deploying LiveKit server on DOKS without host networking, resulting in WebRTC connectivity failures.
**Why it happens:** LiveKit SFU requires direct network access -- only one pod per node with host networking enabled.
**How to avoid:** Use LiveKit Cloud. If self-hosting is required later, dedicate a separate node pool.
**Warning signs:** ICE connection failures, candidates not resolving.

### Pitfall 3: Sample Rate Mismatch Between LiveKit and Sarvam
**What goes wrong:** Audio quality degradation or transcription failures due to sample rate mismatches.
**Why it happens:** LiveKit WebRTC uses 48kHz Opus. Sarvam expects 16kHz PCM/WAV. Without proper resampling, audio is garbled.
**How to avoid:** Use `lkmedia.NewPCMRemoteTrack` with `WithTargetSampleRate(16000)` for incoming audio. For outgoing, `NewPCMLocalTrack(16000, 1, nil)` auto-resamples to 48kHz.
**Warning signs:** Sarvam returns empty transcripts or confidence < 0.3.

### Pitfall 4: Expo New Architecture Compatibility Warning
**What goes wrong:** `expo-doctor` reports `@livekit/react-native` as "Unsupported on New Architecture."
**Why it happens:** LiveKit's npm package metadata hasn't been updated, but the SDK works with New Architecture in practice.
**How to avoid:** Ignore the expo-doctor warning. Test on device with Expo development build. Pin to `@livekit/react-native@2.9.6`.
**Warning signs:** Build failures with Turbo Modules -- use development builds, not Expo Go.

### Pitfall 5: Room Cleanup on Agent Crash
**What goes wrong:** LiveKit room stays open with orphaned agent participant after backend crash/restart.
**Why it happens:** No cleanup hook when Go process exits unexpectedly.
**How to avoid:** Set `EmptyTimeout` on room creation (e.g., 60s). Use `RoomServiceClient.RemoveParticipant` in graceful shutdown. The voice session `expires_at` mechanism already handles stale sessions.
**Warning signs:** Multiple agent participants in a room, or rooms that never close.

## Code Examples

### Verified: LiveKit Token Generation (Go)
```go
// Source: github.com/livekit/protocol/auth
import "github.com/livekit/protocol/auth"

func generateToken(apiKey, apiSecret, room, identity string, isAgent bool) (string, error) {
    at := auth.NewAccessToken(apiKey, apiSecret)
    grant := &auth.VideoGrant{
        RoomJoin: true,
        Room:     room,
    }
    if isAgent {
        grant.RoomAdmin = true  // Agent can manage room
    }
    at.SetVideoGrant(grant).
        SetIdentity(identity).
        SetValidFor(10 * time.Minute)
    return at.ToJWT()
}
```

### Verified: Room Creation + Agent Dispatch
```go
// Source: github.com/livekit/server-sdk-go/v2 README
roomClient := lksdk.NewRoomServiceClient(hostURL, apiKey, apiSecret)

room, err := roomClient.CreateRoom(ctx, &livekit.CreateRoomRequest{
    Name:         fmt.Sprintf("voice-%s", sessionID),
    EmptyTimeout: 120,  // seconds -- auto-close if empty
    MaxParticipants: 2, // patient + agent only
})
```

### Verified: PCM Audio Publishing
```go
// Source: pkg.go.dev/github.com/livekit/server-sdk-go/v2 (v2.16.0)
import "github.com/livekit/server-sdk-go/v2/pkg/lkmedia"

// Create PCM16 track at 16kHz mono -- SDK auto-resamples to 48kHz Opus
publishTrack, err := lkmedia.NewPCMLocalTrack(16000, 1, nil)

// Publish to room
_, err = room.LocalParticipant.PublishTrack(publishTrack, &lksdk.TrackPublicationOptions{
    Name: "agent-voice",
})

// Write Sarvam TTS output as PCM samples
publishTrack.WriteSample(pcmSamples)
```

### Verified: Subscribing to Remote Audio
```go
// Source: pkg.go.dev/github.com/livekit/server-sdk-go/v2 (v2.16.0)
import "github.com/livekit/server-sdk-go/v2/pkg/lkmedia"

type pcmWriter struct {
    audioCh chan<- []byte
}
func (w *pcmWriter) WriteSample(sample lkmedia.PCMSample) error {
    w.audioCh <- sample.Data
    return nil
}

// In OnTrackSubscribed callback:
remoteTrack := lkmedia.NewPCMRemoteTrack(
    track,
    &pcmWriter{audioCh: audioCh},
    lkmedia.WithTargetSampleRate(16000),
    lkmedia.WithTargetChannels(1),
)
```

## LiveKit Hosting Decision

### Recommendation: LiveKit Cloud with India Region Pinning

| Factor | LiveKit Cloud | Self-Hosted on DOKS |
|--------|--------------|---------------------|
| **DPDP Compliance** | YES -- "India South" and "India West" regions available | YES -- BLR1 |
| **Cost (demo scale)** | $0 (Build tier: 1,000 free min/mo) | $48+/mo for dedicated node |
| **Ops burden** | Zero -- managed SFU, TURN, scaling | High -- host networking, TURN certs, Redis, monitoring |
| **Scaling** | Automatic | Manual node pool scaling |
| **Latency** | Optimized India edge | Same region but unoptimized |

**Decision: Use LiveKit Cloud** with region pinning to `india`. Request region pin via LiveKit Cloud dashboard (Support menu). The Build tier (free, 1,000 min/mo) is sufficient for development and initial hospital demos.

**Escalation path:** If volume exceeds Ship tier (5,000 min at $50/mo), evaluate self-hosting. The Go SDK works identically with both hosted and self-hosted LiveKit.

### Environment Variables Needed
```bash
LIVEKIT_URL=wss://your-project.livekit.cloud   # LiveKit Cloud URL
LIVEKIT_API_KEY=APIxxxxxx                        # From LiveKit Cloud dashboard
LIVEKIT_API_SECRET=xxxxxxxxxxxxxxxx              # From LiveKit Cloud dashboard
```

## STUN/TURN

LiveKit Cloud handles all STUN/TURN infrastructure automatically. For self-hosted:

| Feature | Built-in? | Notes |
|---------|-----------|-------|
| ICE over UDP | YES | Works out of the box |
| ICE over TCP | YES | Works out of the box |
| TURN over UDP (port 3478) | YES (embedded) | Requires `turn.enabled: true` in config |
| TURN over TLS (port 5349/443) | YES (embedded) | Requires separate domain + SSL cert |
| STUN | YES | Built into LiveKit server |
| External TURN (coturn) | NOT NEEDED | Embedded TURN has integrated auth |

**For LiveKit Cloud: No TURN/STUN configuration needed.** Everything is handled by the managed service.

## LLM Selection for Voice Pipeline

### Recommendation: Gemini 2.5 Flash (primary), Claude Sonnet (complex reasoning fallback)

| Factor | Gemini 2.5 Flash | Claude Sonnet 4.x | GPT-4o mini |
|--------|------------------|-------------------|-------------|
| **TTFT** | 320-800ms | ~1,234ms | ~562ms |
| **Throughput** | ~250 tok/sec | ~77 tok/sec | ~150 tok/sec |
| **Input cost** | $0.30/1M tokens | $3.00/1M tokens | $0.25/1M tokens |
| **Output cost** | $2.50/1M tokens | $15.00/1M tokens | $2.00/1M tokens |
| **Genkit Go plugin** | YES (googlegenai) | YES (anthropic) | NO (compat_oai only) |
| **Voice suitability** | Best -- native audio, lowest latency | Good quality but too slow for voice | Good but no Genkit plugin |
| **Hindi/Telugu** | Strong multilingual | Strong multilingual | Good multilingual |

**Decision:** Use Gemini 2.5 Flash as the default voice LLM. The project already has `googlegenai` plugin configured in `genkit.go`. Route voice agent queries through `ProviderGoogle` with model `googleai/gemini-2.5-flash`.

The existing `resolveRuntimeRoute` and `modelForRoute` functions in `genkit.go` already support provider routing per agent. Add a `voice_agent` entry that routes to Google/Gemini by default.

### Genkit Go Pipeline for Voice
```go
// Existing pattern in genkit.go -- already working
resp, err := genkit.Generate(ctx, g.g,
    genai.WithModelName("googleai/gemini-2.5-flash"),
    genai.WithSystem(voiceSystemPrompt),
    genai.WithPrompt(userTranscript),
    genai.WithConfig(&genai.GenerationCommonConfig{
        Temperature:     0.3,
        MaxOutputTokens: 256,  // Keep short for voice responses
    }),
)
```

For streaming (reduces perceived latency by starting TTS before full LLM response):
```go
// Existing pattern in genkit.go Stream() method
for value, err := range genkit.GenerateStream(ctx, g.g, opts...) {
    if err != nil { return nil, err }
    if value.Done { break }
    // Feed partial text to TTS as chunks arrive
    tts.Synthesize(ctx, value.Chunk.Text(), handler)
}
```

## React Native / Expo Integration

### Compatibility Status
| Component | Version | Status |
|-----------|---------|--------|
| `@livekit/react-native` | 2.9.6 | Works with RN 0.83, expo-doctor shows false warning |
| `@livekit/react-native-webrtc` | (peer dep) | Required, handles WebRTC native module |
| `@livekit/expo-plugin` | latest | Config plugin for Expo managed builds |
| Expo SDK 55 | ~55.0.5 | New Architecture required (enforced) |
| React Native | 0.83.2 | New Architecture default |

### Expo Config Plugin Setup
```json
// app.json / app.config.ts
{
  "expo": {
    "plugins": [
      "@livekit/expo-plugin",
      [
        "expo-build-properties",
        {
          "ios": {
            "infoPlist": {
              "NSMicrophoneUsageDescription": "Voice assistant requires microphone access"
            }
          }
        }
      ]
    ]
  }
}
```

### Key Consideration: Development Builds Required
LiveKit requires native modules (`@livekit/react-native-webrtc`), so **Expo Go will not work**. Development builds (`npx expo run:android` / `npx expo run:ios`) or EAS Build are required.

### New Architecture
Expo SDK 55 enforces New Architecture. LiveKit SDK 2.9.6 works in practice despite expo-doctor warnings. The `@livekit/react-native-webrtc` bridge functions correctly with the new Fabric renderer.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom WebSocket audio | LiveKit SFU with Go SDK | LiveKit Go SDK v2, 2024 | Handles NAT, codecs, jitter automatically |
| Claude for all agents | Gemini Flash for latency-sensitive | Gemini 2.5 Flash, mid-2025 | 2-3x faster, 10x cheaper for voice |
| Python-only voice agents | Go server-sdk-go/v2 with lkmedia | lkmedia PCM helpers, 2025 | Full Go agent support without Python |
| Separate TURN server | Embedded TURN in LiveKit | LiveKit 1.x | No coturn deployment needed |

**Deprecated/outdated:**
- `server-sdk-go` v1: Migrated to v2 with breaking changes. Always use `/v2` import.
- `pion/opus` for LiveKit audio: The `lkmedia` package in server-sdk-go/v2 handles Opus encode/decode internally. The existing `pion/opus` in go.mod is for the current custom gateway and may become unused.

## Open Questions

1. **LiveKit Cloud India region pin approval timeline**
   - What we know: "India South" and "India West" regions exist. Region pinning requires contacting LiveKit support.
   - What's unclear: How long approval takes, whether Build (free) tier supports region pinning.
   - Recommendation: Apply for region pin immediately via LiveKit Cloud dashboard. Use self-hosted as contingency plan only if rejected.

2. **LiveKit SDK 2.9.6 + Expo 55 New Architecture stability**
   - What we know: Works in practice per GitHub issue reports. expo-doctor warning is a metadata issue.
   - What's unclear: No official Expo 55 compatibility matrix from LiveKit.
   - Recommendation: Build a minimal proof-of-concept before committing to LiveKit on mobile. Test on physical Android device (most hospital staff use Android).

3. **Concurrent agent sessions on single Encore backend instance**
   - What we know: Each voice session spawns a goroutine that joins a LiveKit room. The Go SDK handles WebRTC in-process.
   - What's unclear: Memory/CPU overhead per concurrent voice session on the s-4vcpu-8gb DOKS node.
   - Recommendation: Load test with 5-10 concurrent sessions. If resource-constrained, consider running the agent participant in a separate Kubernetes deployment.

4. **Streaming LLM -> TTS pipeline (sentence-level chunking)**
   - What we know: Genkit Go supports `GenerateStream`. Sarvam TTS accepts text chunks.
   - What's unclear: Optimal chunking strategy -- sentence boundaries vs fixed-size chunks.
   - Recommendation: Start with sentence-boundary detection (split on `.`, `?`, `!`). Refine based on perceived latency.

## Sources

### Primary (HIGH confidence)
- [LiveKit Cloud Region Pinning](https://docs.livekit.io/deploy/admin/regions/region-pinning/) -- India South, India West confirmed (updated 2025-12-11)
- [LiveKit server-sdk-go/v2 v2.16.0](https://pkg.go.dev/github.com/livekit/server-sdk-go/v2) -- PCM audio APIs, room participation
- [LiveKit server-sdk-go README](https://github.com/livekit/server-sdk-go/blob/main/README.md) -- Token generation, RoomServiceClient examples
- [LiveKit self-hosting/deployment](https://docs.livekit.io/transport/self-hosting/deployment/) -- Embedded TURN configuration
- [LiveKit Kubernetes](https://docs.livekit.io/transport/self-hosting/kubernetes/) -- DOKS Helm chart, host networking requirement
- [LiveKit benchmarks](https://docs.livekit.io/transport/self-hosting/benchmark/) -- 3,010 audio participants on 16-core (80% CPU)
- [LiveKit pricing](https://livekit.com/pricing) -- Build (free, 1,000 min), Ship ($50, 5,000 min)
- [Genkit Go plugins](https://github.com/firebase/genkit/tree/main/go/plugins) -- anthropic, googlegenai, ollama confirmed
- Existing codebase: `services/backend/go.mod` -- Genkit v1.4.0, anthropic + googlegenai plugins already integrated

### Secondary (MEDIUM confidence)
- [LiveKit RN New Architecture issue #255](https://github.com/livekit/client-sdk-react-native/issues/255) -- Works despite expo-doctor warning
- [LiveKit client-sdk-react-native releases](https://github.com/livekit/client-sdk-react-native/releases) -- v2.9.6, Dec 2025
- [LiveKit Agents Framework](https://github.com/livekit/agents) -- Python/Node.js only, no Go support confirmed
- [Gemini 2.5 Flash pricing](https://ai.google.dev/gemini-api/docs/pricing) -- $0.30/$2.50 per 1M tokens
- [Artificial Analysis](https://artificialanalysis.ai) -- Gemini 2.5 Flash latency benchmarks

### Tertiary (LOW confidence)
- Gemini 2.5 Flash "sub-800ms" voice latency claims -- from marketing/blog posts, not independently verified against Sarvam STT+TTS pipeline overhead

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- server-sdk-go/v2 is well-documented with clear PCM APIs; Genkit Go plugins confirmed in codebase
- Architecture: MEDIUM-HIGH -- Go agent pattern is proven but requires manual implementation (no framework). PCM bridge pattern verified via SDK docs.
- LiveKit Cloud India: HIGH -- region pinning docs explicitly list "India South, India West"
- Pitfalls: HIGH -- host networking, sample rate, Expo warnings are well-documented issues
- LLM latency claims: MEDIUM -- comparative benchmarks from multiple sources, but real-world voice pipeline latency depends on STT+LLM+TTS combined

**Research date:** 2026-03-18
**Valid until:** 2026-04-18 (30 days -- LiveKit and Genkit are actively developed)
