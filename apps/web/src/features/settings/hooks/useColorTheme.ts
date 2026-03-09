'use client'

import { useCallback, useEffect, useState } from 'react'

export const COLOR_THEME_STORAGE_KEY = 'app-color-theme'
export const COLOR_THEME_CHANGED_EVENT = 'color-theme-changed'

export const THEME_OPTIONS = [
  {
    id: 'emerald',
    label: 'Emerald',
    preview: { sidebar: 'oklch(1 0 0)', background: 'oklch(1 0 0)', accent: 'oklch(0.508 0.118 165.612)' },
  },
  {
    id: 'sky',
    label: 'Sky',
    preview: { sidebar: 'oklch(1 0 0)', background: 'oklch(1 0 0)', accent: 'oklch(0.5 0.134 242.749)' },
  },
  {
    id: 'teal',
    label: 'Teal',
    preview: { sidebar: 'oklch(1 0 0)', background: 'oklch(1 0 0)', accent: 'oklch(0.511 0.096 186.391)' },
  },
] as const

export type ColorThemeId = (typeof THEME_OPTIONS)[number]['id']

const THEME_IDS = new Set<ColorThemeId>(THEME_OPTIONS.map(({ id }) => id))

export const DEFAULT_COLOR_THEME: ColorThemeId = 'emerald'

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
