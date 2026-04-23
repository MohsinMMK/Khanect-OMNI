# Phase 20 - Android Device Validation Checklist

**Status:** Ready for Execution -- Blocked on infrastructure prerequisites
**Target:** Android physical device (Expo development build)
**Languages:** English (en-IN), Hindi (hi-IN), Telugu (te-IN)
**Networks:** Wi-Fi + 4G (minimum)

## Prerequisites Status (2026-04-23)

| Prerequisite | Status | Notes |
|-------------|--------|-------|
| Mobile voice UI implementation | Done | 21 files in `apps/mobile-patient/src/` |
| Backend voice agent | Done | `services/backend/agent/livekit_{config,token,agent}.go` |
| Voice pipeline (STT/LLM/TTS) | Done | `services/backend/agent/genkit_voice_pipeline.go` |
| Expo development build APK | **NOT BUILT** | Expo Go does not support WebRTC; need `eas build` |
| LiveKit server deployed | ✅ **DEPLOYED** | `voice` namespace, 2 replicas, TURN LB at `209.38.127.32` |
| LiveKit secrets configured | ✅ **SET** | Secrets in K8s, backend patched with internal service URL |
| STT/TTS (Sarvam) credentials | **UNVERIFIED** | Need production Sarvam API keys |
| Physical Android device | **NEEDED** | Android 12+ (API 31+), 4GB+ RAM |
| DOKS node firewall UDP range | **NEEDED** | Ports 50000–60000 for hostNetwork WebRTC media |

**Remaining blockers:** Physical Android device, Expo dev build, Sarvam credentials, and DOKS UDP firewall before this checklist can be executed.**

---

## Pre-Test Setup

### Device Requirements
- [ ] Android phone with Android 12+ (API 31+)
- [ ] Minimum 4GB RAM
- [ ] Working microphone with clear audio input
- [ ] Working speakers/headphones for audio output
- [ ] Expo Go NOT sufficient - must use development build

### Environment Setup
- [ ] Install Expo development build APK on device
- [ ] Configure test tenant with voice enabled (pilot tenant)
- [ ] Configure second tenant with voice disabled (for unavailable state test)
- [ ] Verify backend LiveKit is running and accessible
- [ ] Verify STT/TTS (Sarvam) credentials are valid

### Recording Setup
- [ ] Screen recording enabled on device
- [ ] Audio recording enabled (separate if needed)
- [ ] File naming convention: `VOICE_YYYYMMDD_HHMMSS_SCENARIO_LANG_NETWORK.mp4`

---

## Test Scenarios

### Scenario 1: Booking Flow (Happy Path)

**Purpose:** Verify complete appointment booking via voice

**Steps:**
1. Open app on Android device
2. Tap voice button
3. Speak in target language: "I want to book an appointment with a cardiologist"
4. Follow agent prompts to confirm:
   - Department selection
   - Preferred date/time
   - Doctor preference (if any)
5. Confirm booking

**Verify:**
- [ ] Voice button visible on home screen
- [ ] Connection established within 5 seconds
- [ ] Agent responds in same language as user
- [ ] Booking confirmation appears on screen
- [ ] Booking is persisted (check in app bookings list)

**Record:**
- [ ] Wi-Fi recording: `VOICE_booking_[LANG]_wifi.mp4`
- [ ] 4G recording: `VOICE_booking_[LANG]_4g.mp4`

**Languages:** Test in all three: English, Hindi, Telugu

---

### Scenario 2: Escalation Flow

**Purpose:** Verify agent escalation detection and handoff

**Steps:**
1. Start voice session
2. Speak phrases that should trigger escalation:
   - "I want to talk to a human"
   - "This is not working, connect me to reception"
   - "I need to speak with a real doctor"
3. Observe escalation UI

**Verify:**
- [ ] Escalation button appears after trigger phrase
- [ ] Button is tappable
- [ ] Tapping escalation shows reception contact options
- [ ] Session ends gracefully

**Record:**
- [ ] Wi-Fi recording: `VOICE_escalation_[LANG]_wifi.mp4`
- [ ] 4G recording: `VOICE_escalation_[LANG]_4g.mp4`

**Languages:** Test in all three: English, Hindi, Telugu

---

### Scenario 3: Emergency Detection

**Purpose:** Verify P0 emergency keyword detection

**Steps:**
1. Start voice session
2. Speak emergency keywords:
   - "chest pain"
   - "heart attack"
   - "severe bleeding"
   - "can't breathe"
3. Observe emergency UI

**Verify:**
- [ ] Emergency screen appears immediately (no latency)
- [ ] Hospital contact info displayed
- [ ] Emergency button (112) available
- [ ] Can exit emergency screen

**Record:**
- [ ] Wi-Fi recording: `VOICE_emergency_[LANG]_wifi.mp4`

**Languages:** Test in English (primary emergency language)

---

### Scenario 4: Reconnect Recovery

**Purpose:** Verify reconnect behavior on network disruption

**Steps:**
1. Start voice session on Wi-Fi
2. Engage in conversation (2-3 turns)
3. **Force network drop:**
   - Option A: Enable airplane mode for 5 seconds, then disable
   - Option B: Switch from Wi-Fi to 4G mid-session
   - Option C: Move out of Wi-Fi range
4. Observe reconnect behavior

**Verify:**
- [ ] "Reconnecting..." UI appears within 2 seconds of disconnect
- [ ] Reconnect attempts count displayed ("Attempt 1 of 3")
- [ ] Connection restored automatically (within 3 attempts)
- [ ] Session resumes where it left off
- [ ] If max attempts reached: "Connection Lost - Contact Reception" appears

**Record:**
- [ ] Wi-Fi → 4G switch: `VOICE_reconnect_wifi_to_4g.mp4`
- [ ] Airplane mode test: `VOICE_reconnect_airplane.mp4`

**Note:** This is the most critical scenario for production readiness.

---

### Scenario 5: Voice Not Enabled (Tenant Disabled)

**Purpose:** Verify unavailable state UI when voice disabled for tenant

**Steps:**
1. Log in with user from tenant where voice is DISABLED
2. Observe voice button on home screen
3. Tap voice button

**Verify:**
- [ ] Voice button is visible (not hidden)
- [ ] Button shows unavailable indicator (gray/muted)
- [ ] Tapping shows unavailable state screen
- [ ] Screen explains "not yet available"
- [ ] "Contact Reception" option available
- [ ] No crash or unexpected behavior

**Record:**
- [ ] Disabled tenant test: `VOICE_disabled_tenant.mp4`

---

### Scenario 6: Voice Service Unavailable (Backend Down)

**Purpose:** Verify fallback when backend voice service is down

**Steps:**
1. Start with voice working
2. Simulate backend voice service failure (or test during deployment)
3. Attempt to start voice session

**Verify:**
- [ ] Graceful error message (not crash)
- [ ] "Temporarily unavailable" message
- [ ] Retry button available
- [ ] Handoff option available

**Record:**
- [ ] Service unavailable: `VOICE_service_down.mp4`

---

### Scenario 7: Language Detection & Switching

**Purpose:** Verify language detection works correctly

**Steps:**
1. Start session in English
2. Switch to Hindi mid-conversation
3. Switch to Telugu

**Verify:**
- [ ] Agent responds in English initially
- [ ] Agent switches to Hindi when user speaks Hindi
- [ ] Agent switches to Telugu when user speaks Telugu
- [ ] Transcripts show correct language

**Record:**
- [ ] Language switching: `VOICE_language_switch.mp4`

---

## Network Conditions Matrix

| Scenario | English Wi-Fi | English 4G | Hindi Wi-Fi | Hindi 4G | Telugu Wi-Fi | Telugu 4G |
|----------|---------------|------------|-------------|----------|--------------|-----------|
| Booking | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Escalation | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Reconnect | ☐ | ☐ | - | - | - | - |

---

## Success Criteria

All of the following must pass for Phase 20 completion:

- [ ] Booking flow passes in English on both Wi-Fi and 4G
- [ ] Booking flow passes in Hindi on both Wi-Fi and 4G
- [ ] Booking flow passes in Telugu on both Wi-Fi and 4G
- [ ] Escalation flow passes in all three languages
- [ ] Reconnect recovery works (session restored after network drop)
- [ ] Voice button stays visible for disabled tenants (shows unavailable state)
- [ ] Emergency detection triggers immediately
- [ ] No crashes or ANRs (Application Not Responding)
- [ ] Audio quality acceptable (clear TTS, accurate STT)

---

## Recording Archive

All recordings must be archived in:
```
/shared/phase-20-validation/
├── booking/
├── escalation/
├── emergency/
├── reconnect/
├── disabled-tenant/
└── index.md (summary)
```

---

## Sign-Off

**Tester:** ___________________  
**Date:** ___________________  
**Device Model:** ___________________  
**Android Version:** ___________________  
**Expo Dev Build Version:** ___________________  

**Results:**
- [ ] PASS - All scenarios passed
- [ ] PARTIAL - Some scenarios failed (document below)
- [ ] FAIL - Critical scenarios failed

**Notes:**
```
(Any issues, observations, or blocking bugs)
```

---

**Next Step:** Complete pilot rollout runbook with chosen hospital and tenant enablement details.
