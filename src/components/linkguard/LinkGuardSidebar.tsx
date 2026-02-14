'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { BarChart3, Globe, Home, Layers3, LogOut, Settings, Shield, Users2 } from 'lucide-react'
import type { ComponentType } from 'react'

import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

import type { LinkguardNavItem } from './types'

const platformItems: Array<LinkguardNavItem & { icon: ComponentType<{ className?: string }> }> = [
  { label: 'Dashboard', href: '/dashboard', icon: Home },
  { label: 'Bulk Operations', href: '/documents', icon: Layers3 },
  { label: 'Custom Domains', href: '/settings', icon: Globe },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
]

const organizationItems: Array<LinkguardNavItem & { icon: ComponentType<{ className?: string }> }> = [
  { label: 'Teams', href: '/settings', icon: Users2 },
  { label: 'Security', href: '/settings', icon: Shield },
]

interface LinkGuardSidebarProps {
  accountName?: string
}

export function LinkGuardSidebar({ accountName = 'My Account' }: LinkGuardSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/linkguard'
    }

    return pathname === href || pathname.startsWith(`${href}/`)
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="flex h-auto w-full flex-col border-b border-sidebar-border bg-sidebar px-2 py-2 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div className="rounded-xl px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="relative h-8 w-8">
            <span className="absolute left-0 top-1 h-4 w-4 rotate-45 rounded-[3px] border border-accent/50 bg-accent/20" />
            <span className="absolute right-0 top-1 h-4 w-4 rotate-45 rounded-[3px] border border-accent/50 bg-accent/20" />
            <span className="absolute left-1.5 bottom-0 h-4 w-4 rotate-45 rounded-[3px] border border-accent bg-accent/40" />
          </div>
          <p className="text-[27px] font-semibold leading-none tracking-tight text-sidebar-foreground">LinkGuard</p>
        </div>
      </div>

      <nav className="mt-2 flex-1 overflow-y-auto px-2">
        <p className="px-3 text-xs font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/55">
          Platform
        </p>
        <ul className="mt-2 space-y-1">
          {platformItems.map((item) => {
            const Icon = item.icon

            return (
              <li key={item.label}>
                <Link
                  className={cn(
                    'flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm transition-colors',
                    isActive(item.href)
                      ? 'bg-sidebar-accent text-sidebar-foreground'
                      : 'text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground'
                  )}
                  href={item.href}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="mt-5 h-px bg-sidebar-border" />

        <p className="mt-5 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/55">
          Organization
        </p>
        <ul className="mt-2 space-y-1">
          {organizationItems.map((item) => {
            const Icon = item.icon

            return (
              <li key={item.label}>
                <Link
                  className={cn(
                    'flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm transition-colors',
                    isActive(item.href)
                      ? 'bg-sidebar-accent text-sidebar-foreground'
                      : 'text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground'
                  )}
                  href={item.href}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="px-2 pb-2">
        <div className="mb-3 rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-1">
          <button
            className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            type="button"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
          <button
            className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            onClick={handleSignOut}
            type="button"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>

        <div className="flex items-center justify-between rounded-[10px] border border-sidebar-border bg-sidebar-accent px-2 py-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent/35 text-accent">
              <Users2 className="h-4 w-4" />
            </span>
            <span className="text-sm font-medium text-sidebar-foreground">{accountName}</span>
          </div>
          <span className="text-sidebar-foreground/55">›</span>
        </div>
      </div>
    </aside>
  )
}
