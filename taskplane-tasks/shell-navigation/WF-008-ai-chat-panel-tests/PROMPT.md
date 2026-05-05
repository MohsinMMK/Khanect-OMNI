# Task: Write tests for AIChatPanel

## Problem
`AIChatPanel.tsx` is 339 lines with only a weak source-contract test. It has message input, send logic, and chat history display.

## Fixes Required
1. Create `apps/web-vite/app/components/ai/AIChatPanel.test.tsx`.
2. Test cases:
   - Renders in compact and full mode
   - Typing in input updates state
   - Submitting sends message (mock `queryAiServerFn`)
   - Loading state shown while waiting for response
   - Error state shown on failure
   - Message history renders correctly
   - Close button calls onClose callback
3. Mock `queryAiServerFn` from server-fns.

## Verification
- `cd apps/web-vite && pnpm exec vp test --run AIChatPanel.test.tsx`
