'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { type ComponentProps, useEffect } from 'react'
import {
  applyColorThemeToDocument,
  COLOR_THEME_CHANGED_EVENT,
  COLOR_THEME_STORAGE_KEY,
  resolveColorTheme,
} from '@/features/settings/hooks/useColorTheme'

const FONT_SIZE_MAP = { small: '14px', medium: '16px', large: '18px' } as const
const COMPACT_OFFSET = -2

function applyDisplaySettings() {
  const root = document.documentElement
  const fontSize = (localStorage.getItem('app-font-size') || 'medium') as keyof typeof FONT_SIZE_MAP
  const compact = localStorage.getItem('app-compact-mode') === 'true'

  const basePx = parseInt(FONT_SIZE_MAP[fontSize] || '16')
  const finalPx = compact ? basePx + COMPACT_OFFSET : basePx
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
