---
phase: 10
plan: 10-04
title: Audio Encoder and Language Detector
status: complete
completed: 2026-03-12
---

# Summary: Audio Encoder and Language Detector

## What Was Done

Created audio encoding/decoding utilities for Opus-to-WAV conversion and a language detection module, providing the audio pipeline for voice interactions.

### Files Created
- `services/backend/agent/audio/wav.go` — `WAVHeader` struct (44-byte PCM header), `PCMToWAV()` (int16 PCM to WAV bytes), `WAVToPCM()` (WAV to int16 samples + sample rate + channels), `ParseWAVHeader()` with RIFF/WAVE/fmt/data marker validation, little-endian byte order helpers
- `services/backend/agent/audio/decoder.go` — `Decoder` struct wrapping `pion/opus`, `NewDecoder()` (validates sample rate and channels), `Decode()` (Opus frame to PCM int16), `DecodeToWAV()` (Opus to complete WAV), `DecodeStream()` (channel-based continuous decoding), `Close()`
- `services/backend/agent/audio/encoder.go` — `Encoder` struct wrapping `pion/opus`, `NewEncoder()` (default 24kbps bitrate), `Encode()` (PCM to Opus), `EncodeFromWAV()` (WAV to Opus), `Close()`
- `services/backend/agent/audio/encoder_test.go` — Tests for PCM-to-WAV conversion, WAV-to-PCM extraction, WAV header parsing (valid and invalid), PCM round-trip integrity
- `services/backend/agent/language_detector.go` — `LanguageDetector` struct with configurable confidence threshold, `DetectedLanguage` struct (code, confidence, IsReliable), `FromSTTResult()`, `IsSupported()` (6 Indian languages), `ToTTSLanguage()` with English fallback, `GetLanguageName()`
- `services/backend/agent/language_detector_test.go` — Tests for STT result extraction at various confidence levels, threshold boundary, supported language checks, TTS language mapping with fallback, language name lookup

### Key Details
- Pure Go implementation via `github.com/pion/opus` — no CGO required
- Audio pipeline: mobile Opus audio -> server decodes to PCM -> wraps in WAV for Sarvam STT; Sarvam TTS returns WAV -> server may encode to Opus for mobile
- WAV format: 16-bit PCM, configurable sample rate (8000/16000/24000/48000), mono or stereo
- Language detection threshold: 0.7 confidence; supported codes: en-IN, hi-IN, te-IN, ta-IN, kn-IN, ur-IN
- `ToTTSLanguage()` bridges STT detection to TTS synthesis language selection

### Superseded by Phase 11
Phase 11 replaced the WebSocket voice transport with LiveKit SFU architecture. The audio utilities and language detector are **still actively reused**:
- WAV helpers (`wav.go`) are used by the LiveKit agent's `genkit_voice_pipeline.go` for audio processing
- The build-tag-guarded audio publish system (`audio_publish_cgo.go`) converts S16LE PCM to int16 samples using WAV utilities
- Language detection feeds into the Genkit pipeline's response generation to select the appropriate TTS language
- The Opus codec utilities support WebRTC audio track handling in the LiveKit room
