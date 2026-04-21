# Mobile Store Submission Checklist

## Prerequisites

### Apple App Store (iOS)

| Requirement | Status | Notes |
|-------------|--------|-------|
| Apple Developer Account | ❌ Not set up | $99/year — requires D-U-N-S number for organization |
| App Store Connect App | ❌ Not created | Create after Apple Developer enrollment |
| ASC App ID | ❌ Not set | Populate `ascAppId` in `eas.json` |
| Apple Team ID | ❌ Not set | Populate `appleTeamId` in `eas.json` |
| Apple ID | ❌ Not set | Populate `appleId` in `eas.json` |
| Push Notifications cert | ⏸️ Pending | Required for appointment reminders |
| Privacy Policy URL | ✅ Set | `https://khanect.com/privacy` in `app.json` |
| Terms of Service URL | ✅ Set | `https://khanect.com/terms` in `app.json` |

### Google Play Store (Android)

| Requirement | Status | Notes |
|-------------|--------|-------|
| Google Play Developer Account | ❌ Not set up | $25 one-time fee |
| Google Play Console App | ❌ Not created | Create after developer account |
| Service Account Key | ❌ Not created | JSON key for EAS submit — place at `google-play-service-account.json` |
| Data Safety Form | ⏸️ Pending | Required for health apps |
| Privacy Policy URL | ✅ Set | `https://khanect.com/privacy` in `app.json` |
| Terms of Service URL | ✅ Set | `https://khanect.com/terms` in `app.json` |

## EAS Project Setup

```bash
# Patient App
cd apps/mobile-patient
eas init  # Creates project in Expo dashboard, writes projectId to app.json

# Staff App
cd apps/mobile-staff
eas init
```

## Build Commands

```bash
# Development build (local testing)
cd apps/mobile-patient && eas build --profile development --platform android
cd apps/mobile-staff && eas build --profile development --platform android

# Preview build (internal distribution)
cd apps/mobile-patient && eas build --profile preview --platform android
cd apps/mobile-staff && eas build --profile preview --platform android

# Production build (store submission)
cd apps/mobile-patient && eas build --profile production --platform android
cd apps/mobile-staff && eas build --profile production --platform ios
```

## CI/CD

The `.github/workflows/eas-build.yaml` workflow handles automated builds:
- Triggers on mobile app changes
- Supports manual dispatch with platform/profile/app selection
- Gracefully skips when `EXPO_TOKEN` is not configured

### Required GitHub Secrets

| Secret | Purpose |
|--------|---------|
| `EXPO_TOKEN` | EAS CLI authentication |

### Optional GitHub Secrets (for store submit)

| Secret | Purpose |
|--------|---------|
| `GOOGLE_PLAY_SERVICE_ACCOUNT_KEY` | JSON content for Android store submit |
| `APPLE_ASC_APP_ID` | App Store Connect App ID |
| `APPLE_TEAM_ID` | Apple Developer Team ID |

## DPDP Compliance Notes

- All patient data stays in India (DOKS BLR1)
- Mobile apps must not use third-party analytics without consent
- Voice calls via LiveKit stay within BLR1 region
- Push notification data (if any) must not leave India
