# Plan 40-01: Standardize Icon Library (lucide → phosphor)

## Summary

Migrated mobile-patient app from `lucide-react-native` to `phosphor-react-native` for icon consistency across the Khanect OMNI platform.

## Files Updated (12)

### Already Using phosphor-react-native (no changes needed)
1. `src/app/(tabs)/index.tsx`
2. `src/app/(tabs)/appointments.tsx` - Fixed `ChevronRight` → `CaretRight` on line 137

### Migrated from lucide-react-native
3. `src/app/(tabs)/records.tsx` - `Plus, ChevronRight` → `Plus, CaretRight`
4. `src/app/(tabs)/profile.tsx` - `User, Bell, Shield, HelpCircle, LogOut, ChevronRight, Fingerprint, CreditCard, FileCheck` → `User, Bell, Shield, Question, SignOut, CaretRight, Fingerprint, CreditCard, SealCheck`
5. `src/app/emergency.tsx` - `Phone, MapPin, ArrowLeft, Siren` → same names, fixed `fill` prop to `weight="fill"`
6. `src/app/compliance.tsx` - `Shield, Database, Activity, ChevronLeft` → `Shield, Database, Pulse, CaretLeft`
7. `src/app/voice-call.tsx` - `Phone, Mic, MicOff, RefreshCw, Users, AlertCircle` → `Phone, Microphone, MicrophoneSlash, ArrowsClockwise, Users, WarningCircle`, fixed `className` to `style`
8. `src/app/billing.tsx` - `CreditCard, ChevronLeft, Receipt` → `CreditCard, CaretLeft, Receipt`
9. `src/components/voice/BookingConfirmation.tsx` - `Calendar, MapPin, User`
10. `src/components/voice/EmergencyButton.tsx` - `Siren`, fixed `fill` prop to `weight="fill"`
11. `src/components/voice/EscalationButton.tsx` - `User`
12. `src/components/voice/VoiceButton.tsx` - `Mic, MicOff, AlertCircle` → `Microphone, MicrophoneSlash, WarningCircle`

## Icon Mappings Applied

| lucide-react-native | phosphor-react-native |
|---------------------|----------------------|
| ChevronRight | CaretRight |
| ChevronLeft | CaretLeft |
| Mic | Microphone |
| MicOff | MicrophoneSlash |
| RefreshCw | ArrowsClockwise |
| AlertCircle | WarningCircle |
| HelpCircle | Question |
| LogOut | SignOut |
| Activity | Pulse |
| FileCheck | SealCheck |

## API Differences Fixed

1. **Fill prop**: lucide uses `fill="color"`, phosphor uses `weight="fill"`
2. **className**: phosphor doesn't support `className` prop - replaced with `style` object

## Package Changes

- Removed `lucide-react-native` from dependencies
- `phosphor-react-native` already present

## Verification

```bash
pnpm install              # ✓ Success
pnpm --filter @khanect/mobile-patient run typecheck  # ✓ No errors
```

## Commit

```
cleanup(mobile-patient): standardize icon library to phosphor-react-native
```
