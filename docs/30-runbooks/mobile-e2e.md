# Mobile E2E Testing with Maestro

This runbook covers end-to-end testing for the Khanect Omni Health mobile apps using [Maestro](https://maestro.mobile.dev/).

---

## Prerequisites

1. **Maestro CLI**
   ```bash
   curl -Ls "https://get.maestro.mobile.dev" | bash
   export PATH="$PATH:$HOME/.maestro/bin"
   maestro --version
   ```

2. **Simulator / Emulator**
   - iOS: Xcode Simulator (iPhone 15, iOS 17+)
   - Android: Android Emulator (API 34+)

3. **Dev Build**
   ```bash
   # Patient app
   cd apps/mobile-patient
   npx expo run:ios      # or run:android

   # Staff app
   cd apps/mobile-staff
   npx expo run:ios      # or run:android
   ```

---

## Running Tests

### Patient App

```bash
cd apps/mobile-patient
maestro test e2e/flows
```

### Staff App

```bash
cd apps/mobile-staff
maestro test e2e/flows
```

### Single Flow

```bash
maestro test e2e/flows/login.yaml
```

---

## Writing New Flows

Flows live under `apps/mobile-{patient,staff}/e2e/flows/`.

Example flow (`login.yaml`):

```yaml
appId: com.khanect.patient
---
- launchApp
- tapOn: "Email"
- inputText: "test@khanect.com"
- tapOn: "Password"
- inputText: "password123"
- tapOn: "Sign In"
- assertVisible: "Dashboard"
```

Guidelines:
- Use `assertVisible` after key actions
- Prefer text selectors over IDs for readability
- Keep flows under 20 steps; split long journeys

---

## Debugging

| Command | Purpose |
|---------|---------|
| `maestro test --debug e2e/flows/login.yaml` | Verbose output |
| `maestro studio` | Interactive UI inspector |
| `maestro hierarchy` | Dump current view hierarchy |
| `maestro record e2e/flows/login.yaml` | Record video of run |

---

## CI Workflow

The workflow `.github/workflows/mobile-e2e.yaml` is **manual only** (`workflow_dispatch`).
It runs one matrix job per app (`e2e-patient`, `e2e-staff`) that installs Maestro and
runs `maestro test e2e/flows`, failing on any flow failure.

It does not build the app or start an emulator yet, so it only passes on a runner
that already has the app installed. It used to run on every mobile PR with `|| true`,
which reported green without exercising anything; that was removed so a green check
means the flows actually ran.
