'use client'

import { useCallback, useEffect, useState } from 'react'

export const COLOR_THEME_STORAGE_KEY = 'app-color-theme'
export const COLOR_THEME_CHANGED_EVENT = 'color-theme-changed'

export const THEME_OPTIONS = [
  {
    id: 'slate',
    label: 'Slate',
    preview: { sidebar: '#09090b', background: '#fafafa', accent: '#64748b' },
  },
  {
    id: 'warm',
    label: 'Warm',
    preview: { sidebar: '#1c1917', background: '#fafaf9', accent: '#78716c' },
  },
  {
    id: 'cool',
    label: 'Cool',
    preview: { sidebar: '#0c1222', background: '#f8fafc', accent: '#64748b' },
  },
  {
    id: 'sage',
    label: 'Sage',
    preview: { sidebar: '#0f1a14', background: '#f8faf8', accent: '#6b7d72' },
  },
  {
    id: 'rose',
    label: 'Rose',
    preview: { sidebar: '#1a0f14', background: '#faf8f9', accent: '#8a6a78' },
  },
] as const

export type ColorThemeId = (typeof THEME_OPTIONS)[number]['id']

const THEME_IDS = new Set<ColorThemeId>(THEME_OPTIONS.map(({ id }) => id))

export const DEFAULT_COLOR_THEME: ColorThemeId = 'slate'

export function isColorTheme(value: string): value is ColorThemeId {
  return THEME_IDS.has(value as ColorThemeId)
}

export function resolveColorTheme(theme: string | null | undefined): ColorThemeId {
  if (theme && isColorTheme(theme)) {
    return theme
  }

  return DEFAULT_COLOR_THEME
}

export function applyColorThemeToDocument(theme: ColorThemeId) {
  document.documentElement.dataset.colorTheme = theme
}

function getInitialColorTheme(): ColorThemeId {
  if (typeof window === 'undefined') {
    return DEFAULT_COLOR_THEME
  }

  return resolveColorTheme(localStorage.getItem(COLOR_THEME_STORAGE_KEY))
}

export function useColorTheme() {
  const [colorTheme, setColorThemeState] = useState<ColorThemeId>(getInitialColorTheme)

  useEffect(() => {
    applyColorThemeToDocument(colorTheme)
  }, [colorTheme])

  const setColorTheme = useCallback((theme: ColorThemeId) => {
    setColorThemeState(theme)
    localStorage.setItem(COLOR_THEME_STORAGE_KEY, theme)
    applyColorThemeToDocument(theme)
    window.dispatchEvent(new Event(COLOR_THEME_CHANGED_EVENT))
  }, [])

  return { colorTheme, setColorTheme, themes: THEME_OPTIONS }
}
