'use client'

import { useState, useRef, useLayoutEffect, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  IconLayoutGrid as SquaresFour,
  IconClipboardList as ClipboardText,
  IconPackage as Package,
  IconAlertTriangle as Warning,
  IconCalendarEvent as CalendarDots,
  IconSettings as Gear,
  IconLogout as SignOut,
  IconLayoutSidebar as SidebarSimple,
} from '@tabler/icons-react'
import type { Icon as TablerIcon } from '@tabler/icons-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useTenant } from '@/features/auth/context/TenantContext'
import { useSignOut } from '@/features/auth/hooks/useSignOut'
import { cn } from '@/lib/utils'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import gsap from 'gsap'

const STORAGE_KEY = 'sidebar-collapsed'
const EXPANDED_WIDTH = 200
const COLLAPSED_WIDTH = 64

const navItems: { href: string; label: string; icon: TablerIcon; activePattern: RegExp; variant?: string }[] = [
  { href: '/fulfillment', label: 'Board', icon: SquaresFour, activePattern: /^\/fulfillment$/ },
  { href: '/queue', label: 'Queue', icon: ClipboardText, activePattern: /^\/queue/ },
  { href: '/inventory', label: 'Inventory', icon: Package, activePattern: /^\/inventory/ },
  { href: '/alerts', label: 'Alerts', icon: Warning, activePattern: /^\/alerts/, variant: 'warning' },
  { href: '/fulfillment/schedule', label: 'Schedule', icon: CalendarDots, activePattern: /^\/fulfillment\/schedule/ },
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
  variant,
}: {
  href: string
  label: string
  icon: TablerIcon
  collapsed: boolean
  active: boolean
  variant?: string
}) {
  const isWarning = variant === 'warning'
  
  const link = (
    <Link
      href={href}
      className={cn(
        'flex items-center rounded-[10px] py-2 text-sm transition-all duration-200 ease-in-out overflow-hidden',
        collapsed ? 'w-9 mx-auto justify-center' : 'w-full pl-3 pr-3',
        active
          ? (isWarning ? 'bg-destructive/10 text-destructive sidebar-tab-gel' : 'bg-sidebar-accent text-sidebar-foreground sidebar-tab-gel')
          : (isWarning ? 'text-destructive/80 hover:bg-destructive/10 hover:text-destructive' : 'text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground')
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
        <TooltipTrigger render={link} />
        <TooltipContent side="right" sideOffset={12} className={isWarning ? "text-destructive font-medium" : ""}>
          {label}
        </TooltipContent>
      </Tooltip>
    </li>
  )
}

export function FulfillmentSidebar() {
  const pathname = usePathname()
  const { signOut, isSigningOut } = useSignOut()
  const { profile } = useTenant()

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

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'PL' // fallback to Pharma Lab
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const settingsLink = (
    <Link
      href="/fulfillment/settings"
      className={cn(
        'flex items-center rounded-[10px] py-2 text-sm transition-all duration-200 ease-in-out overflow-hidden',
        collapsed ? 'w-9 mx-auto justify-center' : 'w-full pl-3 pr-3',
        /^\/fulfillment\/settings/.test(pathname)
          ? 'bg-sidebar-accent text-sidebar-foreground sidebar-tab-gel'
          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
      )}
    >
      <Gear size={18} stroke={/^\/fulfillment\/settings/.test(pathname) ? 2.5 : 1.5} className="shrink-0" />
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
      className="flex h-full flex-col border-r border-sidebar-border bg-sidebar/70 backdrop-blur-2xl backdrop-saturate-150 sidebar-gel-shade py-2 shrink-0 overflow-hidden"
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
            Fulfillment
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
          {navItems.map((item) => (
            <NavItem 
              key={item.href} 
              href={item.href}
              label={item.label}
              icon={item.icon}
              variant={item.variant}
              collapsed={collapsed} 
              active={item.activePattern.test(pathname)} 
            />
          ))}
        </ul>
      </nav>

      {/* Bottom Area */}
      <div className={cn('pb-2', collapsed ? 'px-1.5' : 'px-2')}>
        {/* Settings + Sign Out grouped card */}
        <div className={cn(
          'mb-3 rounded-xl p-1 transition-all duration-200',
          collapsed ? 'border-transparent bg-transparent' : 'border border-sidebar-border bg-sidebar-accent/55 backdrop-blur-lg'
        )}>
          {collapsed ? (
            <>
              <Tooltip>
                <TooltipTrigger render={settingsLink} />
                <TooltipContent side="right" sideOffset={12}>Settings</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger render={signOutButton} />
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
          'flex items-center rounded-[10px] border border-sidebar-border bg-sidebar-accent/75 backdrop-blur-lg py-2 transition-all duration-200 ease-in-out',
          collapsed ? 'w-9 mx-auto justify-center p-0 border-transparent bg-transparent' : 'w-full pl-2 pr-2 justify-between'
        )}>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <span className="flex items-center justify-center w-full h-full cursor-pointer hover:bg-sidebar-accent/50 rounded-[10px] p-1.5 transition-colors">
                     <Avatar className="h-6 w-6">
                      <AvatarImage src={undefined} alt={profile?.full_name || 'Pharma Lab'} />
                      <AvatarFallback className="bg-accent text-[10px] font-medium text-white">
                        {getInitials(profile?.full_name)}
                      </AvatarFallback>
                    </Avatar>
                  </span>
                }
              />
              <TooltipContent side="right" sideOffset={12}>{profile?.full_name || 'Pharma Lab'}</TooltipContent>
            </Tooltip>
          ) : (
            <>
              <div className="flex items-center min-w-0">
                 <Avatar className="h-7 w-7 shrink-0 mr-2">
                  <AvatarImage src={undefined} alt={profile?.full_name || 'Pharma Lab'} />
                  <AvatarFallback className="bg-accent text-[10px] font-medium text-white">
                    {getInitials(profile?.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0 pr-2">
                  <span className={cn('text-xs font-medium text-sidebar-foreground truncate leading-tight w-[100px]')}>
                    {profile?.full_name || 'Pharma Lab'}
                  </span>
                  <span className={cn('text-[10px] text-sidebar-foreground/60 truncate capitalize leading-tight w-[100px]')}>
                    {profile?.role || 'Fulfillment'}
                  </span>
                </div>
              </div>
              <span className="text-sidebar-foreground/55 shrink-0 px-1">
                ›
              </span>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}
