---
phase: 11
plan: 03
title: TTS Audio Publish to LiveKit Rooms
status: complete
started: 2026-03-18
completed: 2026-03-18
commits: 88366698, 872c42f4
---

# Summary: TTS Audio Publish to LiveKit Rooms

## What Was Done

Added build-tag-guarded TTS audio publishing back to LiveKit rooms so patients hear agent responses as audio.

### New Files
- `audio_publish.go` — `audioPublisher` interface (WritePCM, Close), `publisherTTSHandler` (extracts PCM from WAV, writes to publisher), `createAndPublishTrack()` delegates to build-tag-guarded `newAudioPublisher()`
- `audio_publish_cgo.go` (`//go:build livekit_audio`) — `liveKitAudioPublisher` wrapping `media.PCMLocalTrack`, creates track at given sampleRate, publishes to room, converts S16LE bytes → int16 samples. Requires `libopus-dev` + `libsoxr-dev`.
- `audio_publish_stub.go` (`//go:build !livekit_audio`) — `noopAudioPublisher` that silently drops audio. Transcripts still arrive via data channel.

### Modified Files
- `livekit_agent.go` — `JoinAndServe()` calls `createAndPublishTrack(room, 16000)`, `processAudioLoop()` and `handleUtterance()` now take `audioPublisher` parameter, `synthesizeResponse()` uses `publisherTTSHandler`. Added `noopFallback` type. Removed old `agentTTSHandler`.
- `voice_gateway_test.go` — Added `&noopFallback{}` argument to test calls for updated signatures.

### Build Tag Strategy
- Custom `livekit_audio` tag (not automatic `cgo`) — opt-in when native libs available
- Deploy Docker must: `apt-get install libopus-dev libsoxr-dev` and pass `-tags livekit_audio` to `go build`
- Without tag: audio silently dropped, transcripts still work via data channel
- Fix commit `872c42f4`: Changed from `cgo`/`!cgo` to `livekit_audio`/`!livekit_audio` because `//go:build cgo` matched on Linux CI (which has CGO enabled) but lacked the native libraries, causing build failures

### Dependencies
- `livekit/server-sdk-go/v2/pkg/media` (PCMLocalTrack)
- `livekit/media-sdk` (PCM16Sample type)

## Verification
- `go build ./services/backend/agent/...` — passes (without tag)
- CI Deploy Staging — passed after build tag fix
