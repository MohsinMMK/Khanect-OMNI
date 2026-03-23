'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { type ComponentProps, useEffect } from 'react'
import {
  applyColorThemeToDocument,
  COLOR_THEME_CHANGED_EVENT,
  COLOR_THEME_STORAGE_KEY,
  resolveColorTheme,
} from '@/features/settings/hooks/useColorTheme'

/**
 * Display settings configuration.
 * These values are intentionally hardcoded as they define the base
 * font size scale for the application's display preferences feature.
 * Using rem units for accessibility (respects browser font settings).
 */
const DISPLAY_SETTINGS = {
  fontSize: {
    small: '0.875rem', // 14px at default 16px root
    medium: '1rem', // 16px at default 16px root
    large: '1.125rem', // 18px at default 16px root
  },
  compactOffset: -2, // px reduction in compact mode
} as const

function applyDisplaySettings() {
  const root = document.documentElement
  const fontSize = (localStorage.getItem('app-font-size') || 'medium') as keyof typeof DISPLAY_SETTINGS.fontSize
  const compact = localStorage.getItem('app-compact-mode') === 'true'

  const baseRem = parseFloat(DISPLAY_SETTINGS.fontSize[fontSize] || '1rem')
  // Convert rem to approximate px for calculation (assuming 16px base)
  const basePx = baseRem * 16
  const finalPx = compact ? basePx + DISPLAY_SETTINGS.compactOffset : basePx
  root.style.fontSize = `${finalPx}px`
  root.dataset.fontSize = fontSize
  root.dataset.compact = String(compact)
}

function applyColorTheme() {
  const resolvedTheme = resolveColorTheme(localStorage.getItem(COLOR_THEME_STORAGE_KEY))
  applyColorThemeToDocument(resolvedTheme)
}

function DisplaySettingsInitializer() {
  useEffect(() => {
    applyDisplaySettings()

    const handler = () => applyDisplaySettings()
    window.addEventListener('display-settings-changed', handler)
    return () => window.removeEventListener('display-settings-changed', handler)
  }, [])

  return null
}

function ColorThemeInitializer() {
  useEffect(() => {
    applyColorTheme()

    const handler = () => applyColorTheme()
    window.addEventListener(COLOR_THEME_CHANGED_EVENT, handler)
    return () => window.removeEventListener(COLOR_THEME_CHANGED_EVENT, handler)
  }, [])

  return null
}

export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <ColorThemeInitializer />
      <DisplaySettingsInitializer />
      {children}
    </NextThemesProvider>
  )
}
