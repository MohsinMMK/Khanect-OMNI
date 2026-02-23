'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { Search, Bell, ChevronDown, Settings, LogOut } from 'lucide-react'
import { useCommandPalette } from '@/contexts/CommandPaletteContext'
import { useSignOut } from '@/features/auth/hooks/useSignOut'
import { getPersonaForPath, type AppPersona } from '@/features/auth/lib/rbac'
import { cn } from '@/lib/utils'

const PERSONA_CONFIG: Record<AppPersona, { label: string; defaultPath: string }> = {
  admin: { label: 'Admin', defaultPath: '/dashboard' },
  provider: { label: 'Provider', defaultPath: '/provider' },
  fulfillment: { label: 'Fulfillment', defaultPath: '/fulfillment' },
  facilities: { label: 'Facilities', defaultPath: '/facilities' },
}

const PAGE_LABELS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/schedule': 'Schedule',
  '/patients': 'Patients',
  '/statistics': 'Statistics',
  '/education': 'Education',
  '/articles': 'Articles',
  '/chats': 'Chats',
  '/billing': 'Billing',
  '/documents': 'Documents',
  '/settings': 'Settings',
  '/provider': 'Dashboard',
  '/fulfillment': 'Board',
  '/queue': 'Queue',
  '/inventory': 'Inventory',
  '/alerts': 'Alerts',
  '/facilities': 'Jobs',
  '/facilities/map': 'Map',
  '/facilities/history': 'History',
  '/facilities/alerts': 'Alerts',
  '/facilities/settings': 'Settings',
  '/fulfillment/schedule': 'Schedule',
  '/fulfillment/settings': 'Settings',
}

function getPageLabel(pathname: string): string {
  // Exact match first
  if (PAGE_LABELS[pathname]) return PAGE_LABELS[pathname]
  // Try parent path for dynamic routes like /patients/[id]
  const segments = pathname.split('/')
  while (segments.length > 1) {
    segments.pop()
    const parent = segments.join('/') || '/'
    if (PAGE_LABELS[parent]) return PAGE_LABELS[parent]
  }
  return 'Dashboard'
}

function Dropdown({
  label,
  items,
  onSelect
}: {
  label: string
  items: { label: string; value: string }[]
  onSelect: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors rounded px-1.5 py-0.5 hover:bg-sidebar-accent"
      >
        {label}
        <ChevronDown className="h-3 w-3" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 min-w-[160px] rounded-lg border border-border bg-popover p-1 shadow-elevated z-50">
          {items.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => { onSelect(item.value); setOpen(false) }}
              className={cn(
                'w-full text-left px-3 py-1.5 text-sm rounded-md transition-colors',
                item.label === label
                  ? 'bg-accent/20 text-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function AvatarDropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const { signOut, isSigningOut } = useSignOut()

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="h-7 w-7 rounded-full bg-accent/30 flex items-center justify-center text-xs font-medium text-sidebar-foreground hover:bg-accent/50 transition-colors"
      >
        MK
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 min-w-[160px] rounded-lg border border-border bg-popover p-1 shadow-elevated z-50">
          <button
            type="button"
            onClick={() => { router.push('/settings'); setOpen(false) }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground rounded-md transition-colors"
          >
            <Settings className="h-3.5 w-3.5" />
            Settings
          </button>
          <button
            type="button"
            onClick={() => { signOut(); setOpen(false) }}
            disabled={isSigningOut}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground rounded-md transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  )
}

export function TopNavBar() {
  const pathname = usePathname()
  const router = useRouter()
  const { setOpen } = useCommandPalette()
  const currentPersona = getPersonaForPath(pathname) ?? 'admin'
  const pageLabel = getPageLabel(pathname)

  const personaItems = Object.entries(PERSONA_CONFIG).map(([key, cfg]) => ({
    label: cfg.label,
    value: key,
  }))

  return (
    <header className="h-12 bg-sidebar flex items-center px-4 shrink-0 sticky top-0 z-50 border-b border-sidebar-border">
      {/* Left: Logo + Breadcrumbs */}
      <div className="flex items-center gap-1 min-w-0">
        {/* Logo */}
        <div className="flex items-center gap-2 mr-1">
          <div className="relative h-5 w-5 shrink-0">
            <span className="absolute left-0 top-0.5 h-2.5 w-2.5 rotate-45 rounded-[2px] border border-accent/50 bg-accent/20" />
            <span className="absolute right-0 top-0.5 h-2.5 w-2.5 rotate-45 rounded-[2px] border border-accent/50 bg-accent/20" />
            <span className="absolute bottom-0 left-0.5 h-2.5 w-2.5 rotate-45 rounded-[2px] border border-accent bg-accent/40" />
          </div>
          <span className="text-base font-semibold text-sidebar-foreground tracking-tight">Omni</span>
        </div>

        <span className="text-sidebar-foreground/30 mx-1">/</span>

        {/* Org name */}
        <Dropdown
          label="Mina Hospital"
          items={[{ label: 'Mina Hospital', value: 'mina' }]}
          onSelect={() => {}}
        />

        <span className="text-sidebar-foreground/30 mx-1">/</span>

        {/* Persona switcher */}
        <Dropdown
          label={PERSONA_CONFIG[currentPersona].label}
          items={personaItems}
          onSelect={(value) => {
            const cfg = PERSONA_CONFIG[value as AppPersona]
            if (cfg) router.push(cfg.defaultPath)
          }}
        />

        <span className="text-sidebar-foreground/30 mx-1">/</span>

        {/* Current page */}
        <span className="text-sm text-sidebar-foreground">{pageLabel}</span>
      </div>

      {/* Right: Search + Bell + Avatar */}
      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 text-sm text-sidebar-foreground/50 hover:text-sidebar-foreground bg-sidebar-accent rounded-lg px-3 py-1.5 transition-colors"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-sidebar-border bg-sidebar px-1.5 py-0.5 text-[10px] text-sidebar-foreground/40">
            ⌘K
          </kbd>
        </button>

        <button type="button" className="relative p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors">
          <Bell className="h-4 w-4 text-sidebar-foreground/60" />
          <span className="absolute top-1 right-1 h-1.5 w-1.5 bg-destructive rounded-full" />
        </button>

        <AvatarDropdown />
      </div>
    </header>
  )
}
