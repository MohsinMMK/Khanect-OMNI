'use client'

import { useState, useRef, useLayoutEffect, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  IconHome as House,
  IconCalendarEvent as CalendarDots,
  IconUsers as Users,
  IconChartBar as ChartBar,
  IconSchool as GraduationCap,
  IconArticle as Article,
  IconMessageCircle as ChatCircleDots,
  IconCreditCard as CreditCard,
  IconFolderOpen as FolderOpen,
  IconSettings as Gear,
  IconLogout as SignOut,
  IconUserCircle as UserCircle,
  IconLayoutSidebar as SidebarSimple,
} from '@tabler/icons-react'
import type { Icon as TablerIcon } from '@tabler/icons-react'
import { useSignOut } from '@/features/auth/hooks/useSignOut'
import { cn } from '@/lib/utils'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import gsap from 'gsap'

const STORAGE_KEY = 'sidebar-collapsed'
const EXPANDED_WIDTH = 200
const COLLAPSED_WIDTH = 64

const generalItems: { href: string; label: string; icon: TablerIcon }[] = [
  { href: '/dashboard', label: 'Dashboard', icon: House },
  { href: '/schedule', label: 'Schedule', icon: CalendarDots },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/statistics', label: 'Statistics & reports', icon: ChartBar },
  { href: '/education', label: 'Education', icon: GraduationCap },
  { href: '/articles', label: 'My articles', icon: Article },
]

const toolsItems: { href: string; label: string; icon: TablerIcon }[] = [
  { href: '/chats', label: 'Chats & calls', icon: ChatCircleDots },
  { href: '/billing', label: 'Billing', icon: CreditCard },
  { href: '/documents', label: 'Documents base', icon: FolderOpen },
]

/** Label animation classes shared across nav items, logo text, and bottom area */
function labelClasses(collapsed: boolean, ml = 'ml-3') {
  return cn(
    'overflow-hidden whitespace-nowrap transition-all duration-200 ease-in-out',
    collapsed ? 'max-w-0 opacity-0 ml-0' : `max-w-[200px] opacity-100 ${ml}`
  )
}

/** Standalone NavItem – extracted outside Sidebar to avoid re-creation every render */
function NavItem({
  href,
  label,
  icon: Icon,
  collapsed,
  active,
}: {
  href: string
  label: string
  icon: TablerIcon
  collapsed: boolean
  active: boolean
}) {
  const link = (
    <Link
      href={href}
      className={cn(
        'flex items-center rounded-[10px] py-2 text-sm transition-all duration-200 ease-in-out overflow-hidden',
        collapsed ? 'w-9 mx-auto justify-center' : 'w-full pl-3 pr-3',
        active
          ? 'bg-sidebar-accent text-sidebar-foreground'
          : 'text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground'
      )}
    >
      <Icon size={18} stroke={active ? 2.5 : 1.5} className="shrink-0 transition-all duration-200" />
      <span className={labelClasses(collapsed)}>
        {label}
      </span>
    </Link>
  )

  if (!collapsed) return <li>{link}</li>

  return (
    <li>
      <Tooltip>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right" sideOffset={12}>{label}</TooltipContent>
      </Tooltip>
    </li>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const { signOut, isSigningOut } = useSignOut()

  // Collapse state – initialize false to avoid SSR/hydration mismatch
  const [collapsed, setCollapsed] = useState(false)

  // Ref for GSAP sidebar width animation
  const sidebarRef = useRef<HTMLElement>(null)

  // Hydrate collapsed state from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'true') {
      setTimeout(() => setCollapsed(true), 0)
    }
  }, [])

  // Persist collapsed state
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(collapsed))
  }, [collapsed])

  // GSAP sidebar width animation
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(sidebarRef.current, {
        width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    })

    return () => ctx.revert()
  }, [collapsed])

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => !prev)
  }, [])

  const isActive = useCallback((href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/'
    }
    return pathname === href || pathname.startsWith(href + '/')
  }, [pathname])

  const settingsLink = (
    <Link
      href="/settings"
      className={cn(
        'flex items-center rounded-[10px] py-2 text-sm transition-all duration-200 ease-in-out overflow-hidden',
        collapsed ? 'w-9 mx-auto justify-center' : 'w-full pl-3 pr-3',
        isActive('/settings')
          ? 'bg-sidebar-accent text-sidebar-foreground'
          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
      )}
    >
      <Gear size={18} stroke={isActive('/settings') ? 2.5 : 1.5} className="shrink-0" />
      <span className={labelClasses(collapsed)}>Settings</span>
    </Link>
  )

  const signOutButton = (
    <button
      className={cn(
        'flex items-center rounded-[10px] py-2 text-sm text-sidebar-foreground/70 transition-all duration-200 ease-in-out hover:bg-sidebar-accent hover:text-sidebar-foreground overflow-hidden',
        collapsed ? 'w-9 mx-auto justify-center' : 'w-full pl-3 pr-3'
      )}
      onClick={() => signOut()}
      disabled={isSigningOut}
      type="button"
    >
      <SignOut size={18} stroke={1.5} className="shrink-0" />
      <span className={labelClasses(collapsed)}>Sign Out</span>
    </button>
  )

  return (
    <aside
      ref={sidebarRef}
      className="flex h-full flex-col border-r border-sidebar-border bg-sidebar py-2 shrink-0 overflow-hidden"
      style={{ width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
    >
      {/* Navigation */}
      <nav className={cn('flex-1 overflow-y-auto overflow-x-hidden pt-2', collapsed ? 'px-1.5' : 'px-2')}>
        {/* General Section Header */}
        <div className={cn(
          'flex items-center justify-between transition-all duration-200 ease-in-out',
          collapsed ? 'h-0 opacity-0 mb-0 overflow-hidden' : 'h-auto opacity-100 mb-2 px-3'
        )}>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/55 whitespace-nowrap">
            General
          </p>
          <button
            onClick={toggleCollapsed}
            className="shrink-0 rounded-lg p-1.5 transition-all duration-200 text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-accent/60"
            title="Collapse sidebar"
            type="button"
          >
            <SidebarSimple size={18} stroke={1.5} />
          </button>
        </div>
        
        {/* Collapsed view Expand button (replaces General header) */}
        {collapsed && (
          <div className="mb-2 flex justify-center">
             <button
              onClick={toggleCollapsed}
              className="group relative flex items-center justify-center rounded-lg p-1.5 transition-colors text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 h-8 w-8 mx-auto mt-1"
              title="Expand sidebar"
              type="button"
            >
              <SidebarSimple size={18} stroke={1.5} className="rotate-180" />
            </button>
          </div>
        )}

        <ul className={cn('space-y-1', !collapsed && 'mt-2')}>
          {generalItems.map((item) => (
            <NavItem key={item.href} {...item} collapsed={collapsed} active={isActive(item.href)} />
          ))}
        </ul>

        {/* Divider */}
        <div className={cn('h-px bg-sidebar-border', collapsed ? 'mx-2 my-3' : 'mt-5')} />

        {/* Tools Section */}
        <p
          className={cn(
            'px-3 text-sm font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/55 overflow-hidden whitespace-nowrap transition-all duration-200 ease-in-out',
            collapsed ? 'h-0 opacity-0 mt-0 mb-0' : 'h-auto opacity-100 mt-5 mb-2'
          )}
        >
          Tools
        </p>
        <ul className={cn('space-y-1', !collapsed && 'mt-2')}>
          {toolsItems.map((item) => (
            <NavItem key={item.href} {...item} collapsed={collapsed} active={isActive(item.href)} />
          ))}
        </ul>
      </nav>

      {/* Bottom Area */}
      <div className={cn('pb-2', collapsed ? 'px-1.5' : 'px-2')}>
        {/* Settings + Sign Out grouped card */}
        <div className={cn(
          'mb-3 rounded-xl p-1 transition-all duration-200',
          collapsed ? 'border-transparent bg-transparent' : 'border border-sidebar-border bg-sidebar-accent/40'
        )}>
          {collapsed ? (
            <>
              <Tooltip>
                <TooltipTrigger asChild>{settingsLink}</TooltipTrigger>
                <TooltipContent side="right" sideOffset={12}>Settings</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>{signOutButton}</TooltipTrigger>
                <TooltipContent side="right" sideOffset={12}>Sign Out</TooltipContent>
              </Tooltip>
            </>
          ) : (
            <>
              {settingsLink}
              {signOutButton}
            </>
          )}
        </div>

        {/* Account card */}
        <div className={cn(
          'flex items-center rounded-[10px] border border-sidebar-border bg-sidebar-accent py-2 transition-all duration-200 ease-in-out',
          collapsed ? 'w-9 mx-auto justify-center' : 'w-full pl-2 pr-2 justify-between'
        )}>
          <div className="flex items-center">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/35 text-accent">
              <UserCircle size={18} stroke={2.5} />
            </span>
            <span className={cn('text-sm font-medium text-sidebar-foreground', labelClasses(collapsed, 'ml-2'))}>
              My Account
            </span>
          </div>
          <span
            className={cn(
              'text-sidebar-foreground/55 overflow-hidden transition-all duration-200 ease-in-out',
              collapsed ? 'max-w-0 opacity-0' : 'max-w-4 opacity-100'
            )}
          >
            ›
          </span>
        </div>
      </div>
    </aside>
  )
}
