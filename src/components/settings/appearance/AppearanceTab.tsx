'use client'

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { Sun, Moon, Monitor } from 'lucide-react'

const themes = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
] as const

const fontSizes = ['small', 'medium', 'large'] as const

function dispatchDisplayChange() {
  window.dispatchEvent(new Event('display-settings-changed'))
}

export default function AppearanceTab() {
  const { theme, setTheme } = useTheme()
  const [fontSize, setFontSizeState] = useState<string>('medium')
  const [compactMode, setCompactModeState] = useState(false)

  // Read persisted values on mount
  useEffect(() => {
    setFontSizeState(localStorage.getItem('app-font-size') || 'medium')
    setCompactModeState(localStorage.getItem('app-compact-mode') === 'true')
  }, [])

  const setFontSize = (size: string) => {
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
    <div className="space-y-6">
      {/* Theme */}
      <Card className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {themes.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTheme(id)}
                className={cn(
                  'cursor-pointer rounded-xl p-4 border-2 transition-all text-center',
                  theme === id
                    ? 'ring-2 ring-accent-pink border-accent-pink'
                    : 'border-neutral-200 hover:border-neutral-300'
                )}
              >
                <div className="flex flex-col items-center gap-3">
                  <Icon className="w-5 h-5 text-muted-foreground" />
                  <div
                    className={cn(
                      'w-full h-16 rounded-lg overflow-hidden',
                      id === 'light' && 'bg-white border border-neutral-200',
                      id === 'dark' && 'bg-sidebar',
                      id === 'system' && 'flex'
                    )}
                  >
                    {id === 'system' && (
                      <>
                        <div className="w-1/2 h-full bg-white border-r border-neutral-200" />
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

      {/* Accent Color */}
      <Card className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Accent Color</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-center">
            <div className="flex -space-x-1">
              <div className="w-8 h-8 rounded-full bg-accent-midnight ring-2 ring-white dark:ring-neutral-900" />
              <div className="w-8 h-8 rounded-full bg-accent-yellow ring-2 ring-white dark:ring-neutral-900" />
              <div className="w-8 h-8 rounded-full bg-accent-pink ring-2 ring-white dark:ring-neutral-900" />
              <div className="w-8 h-8 rounded-full bg-accent-sage ring-2 ring-white dark:ring-neutral-900" />
              <div className="w-8 h-8 rounded-full bg-accent-green ring-2 ring-white dark:ring-neutral-900" />
              <div className="w-8 h-8 rounded-full bg-accent-red ring-2 ring-white dark:ring-neutral-900" />
            </div>
            <p className="text-xs text-muted-foreground">Denim palette</p>
          </div>
        </CardContent>
      </Card>

      {/* Display */}
      <Card className="rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Display</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Font Size */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Font Size</label>
            <div className="flex rounded-lg border border-neutral-200 overflow-hidden">
              {fontSizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={cn(
                    'px-4 py-2 text-sm font-medium transition-colors flex-1',
                    fontSize === size
                      ? 'bg-accent-pink/20 text-foreground'
                      : 'text-muted-foreground hover:bg-neutral-50'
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
              onClick={() => setCompactMode(!compactMode)}
              className={cn(
                'relative w-11 h-6 rounded-full transition-colors',
                compactMode ? 'bg-accent-sage' : 'bg-neutral-300'
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-sm',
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
