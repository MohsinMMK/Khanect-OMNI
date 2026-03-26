# Patient Voice History Screen

- Route: `/voice-history`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/voice-history.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: voice

## Purpose

Displays history of voice assistant sessions with duration and outcome.

## Composition

- Header with title "Voice History"
- Loading state
- Empty state (default - no API connected)
- Session list (when data available)

## Session Card

- Date
- Outcome badge (colored)
- Duration (mm:ss format)
- Language code

## Key Dependencies

- `expo-router` - Navigation (router)
- `react-native` - FlatList, RefreshControl
- `react-native-safe-area-context` - SafeAreaView

## Outcome Colors

| Outcome | Color |
|---------|-------|
| success | green (#22c55e) |
| escalated | amber (#f59e0b) |
| error | red (#ef4444) |
| default | gray (#6b7280) |

## Navigation Notes

- Stack screen (no tab bar)
- Intended to be accessed from Profile (link not yet added)
- No back button in UI (rely on system back)

## Platform Considerations

- Uses FlatList for session list
- Pull-to-refresh supported
- SafeAreaView for notch handling

## Implementation Notes

- **Currently placeholder** - no API integration
- `VoiceSessionRecord` interface defined inline
- `loadHistory()` sets empty array
- TODO comments indicate planned API endpoint: `/api/voice/history`
- Duration formatted as `minutes:seconds`

## Future Enhancements

- Connect to voice session API
- Add transcript preview
- Add tap-to-view-details
- Filter by outcome/date

## Related Docs

- [`./voice-call.md`](./voice-call.md) - Voice call screen
- [`./profile.md`](./profile.md) - Profile (intended access point)
