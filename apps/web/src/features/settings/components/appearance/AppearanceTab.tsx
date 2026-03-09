'use client'

import { useState } from 'react'
import { useTheme } from 'next-themes'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { Sun, Moon, Monitor } from '@/components/icons/phosphor'
import { useColorTheme } from '@/features/settings/hooks/useColorTheme'

const themes = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
] as const

const fontSizes = ['small', 'medium', 'large'] as const
type FontSize = (typeof fontSizes)[number]

function dispatchDisplayChange() {
  window.dispatchEvent(new Event('display-settings-changed'))
}

function getInitialFontSize(): FontSize {
  if (typeof window === 'undefined') {
    return 'medium'
  }

  const storedFontSize = localStorage.getItem('app-font-size')
  if (storedFontSize === 'small' || storedFontSize === 'medium' || storedFontSize === 'large') {
    return storedFontSize
  }

  return 'medium'
}

function getInitialCompactMode(): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  return localStorage.getItem('app-compact-mode') === 'true'
}

export default function AppearanceTab() {
  const { theme, setTheme } = useTheme()
  const { colorTheme, setColorTheme, themes: colorThemes } = useColorTheme()
  const [fontSize, setFontSizeState] = useState<FontSize>(getInitialFontSize)
  const [compactMode, setCompactModeState] = useState(getInitialCompactMode)

  const setFontSize = (size: FontSize) => {
    setFontSizeState(size)
    localStorage.setItem('app-font-size', size)
    dispatchDisplayChange()
  }

  const setCompactMode = (enabled: boolean) => {
    setCompactModeState(enabled)
    localStorage.setItem('app-compact-mode', String(enabled))
    dispatchDisplayChange()
  }


  return (
    <div className="flex flex-col gap-6">
      {/* Theme */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {themes.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTheme(id)}
                className={cn(
                  'cursor-pointer rounded-xl border p-4 text-center transition-all',
                  theme === id
                    ? 'border-border bg-muted ring-2 ring-ring'
                    : 'border-border hover:border-ring/50'
                )}
              >
                <div className="flex flex-col items-center gap-3">
                  <Icon className="w-5 h-5 text-muted-foreground" />
                  <div
                    className={cn(
                      'h-16 w-full overflow-hidden rounded-lg border border-border',
                      id === 'light' && 'bg-card',
                      id === 'dark' && 'bg-sidebar',
                      id === 'system' && 'flex'
                    )}
                  >
                    {id === 'system' && (
                      <>
                        <div className="h-full w-1/2 border-r border-border bg-card" />
                        <div className="w-1/2 h-full bg-sidebar" />
                      </>
                    )}
                  </div>
                  <span className="text-sm font-medium">{label}</span>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Color Theme */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Color Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {colorThemes.map(({ id, label, preview }) => (
              <button
                key={id}
                type="button"
                onClick={() => setColorTheme(id)}
                className={cn(
                  'rounded-xl border p-3 text-left transition-all',
                  colorTheme === id
                    ? 'border-border bg-muted ring-2 ring-ring'
                    : 'border-border hover:border-ring/50'
                )}
              >
                <div className="mb-3 h-16 overflow-hidden rounded-lg border border-border">
                  <div className="flex h-full">
                    <div className="w-5" style={{ backgroundColor: preview.sidebar }} />
                    <div
                      className="flex flex-1 items-center justify-center"
                      style={{ backgroundColor: preview.background }}
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: preview.accent }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{label}</span>
                  {colorTheme === id && (
                    <span className="text-xs text-muted-foreground">Active</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Display */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Display</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {/* Font Size */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Font Size</label>
            <div className="flex overflow-hidden rounded-lg border border-border">
              {fontSizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setFontSize(size)}
                  className={cn(
                    'px-4 py-2 text-sm font-medium transition-colors flex-1',
                    fontSize === size
                      ? 'bg-secondary text-secondary-foreground'
                      : 'text-muted-foreground hover:bg-muted'
                  )}
                >
                  {size.charAt(0).toUpperCase() + size.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Compact Mode */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Compact Mode</p>
              <p className="text-xs text-muted-foreground">
                Reduce spacing and padding for denser layouts
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCompactMode(!compactMode)}
              className={cn(
                'relative h-6 w-11 rounded-full transition-colors',
                compactMode ? 'bg-primary' : 'bg-muted'
              )}
            >
              <span
                className={cn(
                  'absolute left-0.5 top-0.5 h-5 w-5 rounded-full border border-border bg-card shadow-sm transition-transform',
                  compactMode && 'translate-x-5'
                )}
              />
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
