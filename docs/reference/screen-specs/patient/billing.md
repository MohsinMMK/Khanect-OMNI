# Patient Billing Screen

- Route: `/billing`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/billing.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: billing

## Purpose

Displays patient's billing summary, current balance, and invoice history.

## Composition

- Header with back button and title "Billing & Payments"
- Loading state (ActivityIndicator)
- Error state with retry
- Balance Card (blue gradient):
  - Current Balance (large)
  - Total Invoiced / Total Paid stats
- Info box with summary text
- Recent Invoices list
- Disclaimer text

## Invoice Card

- Invoice number with Receipt icon
- Status badge (colored)
- Date, Due date, Total, Balance Due (if applicable)

## Key Dependencies

- `expo-router` - Navigation
- `phosphor-react-native` - Icons (CreditCard, CaretLeft, Receipt)
- `react-native-safe-area-context` - SafeAreaView
- `../stores/authStore` - User data (patient_id)
- `@khanect/data-layer` - `useBillingSummaryQuery`, `BillingInvoice`, `BillingSummary`

## Status Colors

| Status | Color |
|--------|-------|
| paid, completed | green (#22c55e) |
| pending, partial, sent | amber (#f59e0b) |
| overdue, failed | red (#ef4444) |
| draft, cancelled, refunded | gray (#6b7280) |

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Profile → Billing & Payments
- Back button returns to Profile
- Pull-to-refresh supported

## Platform Considerations

- Uses StyleSheet for complex styling (balance card, invoice cards)
- SafeAreaView for notch handling
- ScrollView with RefreshControl

## Implementation Notes

- Currency formatted using `Intl.NumberFormat('en-IN')` for INR
- Amounts stored in paise (divide by 100 for rupees)
- Patient ID from `user?.user_metadata?.patient_id` or `app_metadata`
- Shows error if patient record not linked
- Data fetched via `@khanect/data-layer` TanStack Query hooks

## Related Docs

- [`./profile.md`](./profile.md) - Profile screen (access point)
- [`../../admin/billing.md`](../admin/billing.md) - Admin billing view
