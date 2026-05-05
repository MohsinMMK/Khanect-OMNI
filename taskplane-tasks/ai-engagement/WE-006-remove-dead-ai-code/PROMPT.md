# Task: Remove dead AI streaming code

## Problem
~150 lines of orphaned streaming AI UI: `AssistantSidebar.tsx`, `StreamingContent.tsx`, `useAiStream` hook, and `ChatMessage.tsx`. They are never imported anywhere. The right sidebar uses non-streaming `AIChatPanel` instead.

## Fixes Required
1. Check if `AssistantSidebar` is imported anywhere (grep across codebase).
2. If not imported:
   - Delete `app/components/ai/AssistantSidebar.tsx`
   - Delete `app/components/ai/StreamingContent.tsx`  
   - Delete `app/lib/data-layer/ai-hooks.ts` (or just `useAiStream` if other exports are used)
   - Keep `ChatMessage.tsx` if `AIChatPanel` uses it; delete if not
3. If `AIChatPanel` does NOT use `ChatMessage.tsx`, delete it too.
4. Remove any exports for deleted files from `app/components/ai/index.ts`.
5. Remove `ai-chat.ts` re-export indirection at `app/lib/server-fns/ai-chat.ts` — inline the import in `AIChatPanel.tsx` to use `./ai` directly.

## Verification
- `cd apps/web-vite && pnpm exec vp lint`
- `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- `cd apps/web-vite && pnpm exec vp build`
- Grep to confirm no remaining references to deleted files
