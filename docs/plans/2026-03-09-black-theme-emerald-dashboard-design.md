# Black Theme Emerald Dashboard Design

## Summary

Restore the dashboard's emerald chart palette for the `black` color theme in both light and dark mode without changing the other color themes.

## Problem

The dashboard admin stats use shared chart tokens such as `--chart-1`, `--chart-2`, and `--chart-4`. In the `black` color theme, those tokens are overridden to grayscale, which makes the dashboard lose its intended emerald emphasis.

## Chosen Approach

Update only the `black` color theme token blocks in `apps/web/src/app/globals.css`:

- `[data-color-theme="black"]`
- `.dark[data-color-theme="black"], [data-color-theme="black"].dark`

The fix will restore the emerald chart scale already used by the default token set.

## Why This Approach

- It keeps the dashboard component code theme-driven.
- It preserves `warm`, `sage`, and `rose` exactly as they are.
- It avoids one-off hardcoded emerald classes in dashboard components.
- It has the smallest blast radius for a visible design bug.

## Verification

- Add a targeted test that asserts the `black` theme CSS block no longer uses grayscale chart tokens.
- Run the targeted test.
- Run web typecheck.
