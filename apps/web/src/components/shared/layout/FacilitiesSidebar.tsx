'use client'

import { useState, useRef, useLayoutEffect, useCallback, useEffect, type ComponentPropsWithoutRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  IconClipboardList as ClipboardText,
  IconCalendarEvent as CalendarDots,
  IconMapPin as MapPin,
  IconClock as Clock,
  IconBell as Bell,
  IconAlertTriangle as Warning,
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

const navItems: { href: string; label: string; icon: TablerIcon; activePattern: RegExp; variant?: string; badge?: string }[] = [
  { href: '/facilities', label: 'My Jobs', icon: ClipboardText, activePattern: /^\/facilities$/ },
  { href: '/facilities/schedule', label: 'Schedule', icon: CalendarDots, activePattern: /^\/facilities\/schedule/ },
  { href: '/facilities/map', label: 'Location Map', icon: MapPin, activePattern: /^\/facilities\/map/ },
  { href: '/facilities/history', label: 'History', icon: Clock, activePattern: /^\/facilities\/history/ },
  { href: '/facilities/alerts', label: 'Alerts', icon: Bell, activePattern: /^\/facilities\/alerts/, variant: 'warning', badge: '2' },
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
  badge,
}: {
  href: string
  label: string
  icon: TablerIcon
  collapsed: boolean
  active: boolean
  variant?: string
  badge?: string
}) {
  const isWarning = variant === 'warning'
  
  const link = (
    <Link
      href={href}
      className={cn(
        'flex items-center rounded-[10px] py-2 text-sm transition-all duration-200 ease-in-out overflow-hidden',
        collapsed ? 'w-9 mx-auto justify-center relative' : 'w-full pl-3 pr-3',
        active
          ? (isWarning ? 'bg-destructive/10 text-destructive sidebar-tab-gel' : 'bg-sidebar-accent text-sidebar-foreground sidebar-tab-gel')
          : (isWarning ? 'text-destructive/80 hover:bg-destructive/10 hover:text-destructive' : 'text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground')
      )}
    >
      <Icon size={18} stroke={active ? 2.5 : 1.5} className="shrink-0 transition-all duration-200" />
      <span className={cn(labelClasses(collapsed), "flex-1 flex items-center justify-between")}>
        <span>{label}</span>
        {badge && (
          <span className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold">
            {badge}
          </span>
        )}
      </span>
      {/* Badge dot for collapsed state */}
      {collapsed && badge && (
        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive ring-2 ring-sidebar" />
      )}
    </Link>
  )

  if (!collapsed) return <li>{link}</li>

  return (
    <li>
      <Tooltip>
        <TooltipTrigger render={link} />
        <TooltipContent side="right" sideOffset={12} className={isWarning ? "text-destructive font-medium" : ""}>
          {label} {badge && `(${badge})`}
        </TooltipContent>
      </Tooltip>
    </li>
  )
}

type FacilitiesSidebarProps = ComponentPropsWithoutRef<'aside'>

export function FacilitiesSidebar({ className, ...props }: FacilitiesSidebarProps) {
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
    if (!name) return 'BM' // fallback to Bob Maintenance
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const settingsLink = (
    <Link
      href="/facilities/settings"
      className={cn(
        'flex items-center rounded-[10px] py-2 text-sm transition-all duration-200 ease-in-out overflow-hidden',
        collapsed ? 'w-9 mx-auto justify-center' : 'w-full pl-3 pr-3',
        /^\/facilities\/settings/.test(pathname)
          ? 'bg-sidebar-accent text-sidebar-foreground sidebar-tab-gel'
          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
      )}
    >
      <Gear size={18} stroke={/^\/facilities\/settings/.test(pathname) ? 2.5 : 1.5} className="shrink-0" />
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
      className={cn("flex h-full flex-col border-r border-sidebar-border bg-sidebar/70 backdrop-blur-2xl backdrop-saturate-150 sidebar-gel-shade py-2 shrink-0 overflow-hidden", className)}
      style={{ width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
      {...props}
    >
      {/* Navigation */}
      <nav className={cn('flex-1 overflow-y-auto overflow-x-hidden pt-2', collapsed ? 'px-1.5' : 'px-2')}>
        {/* General Section Header */}
        <div className={cn(
          'flex items-center justify-between transition-all duration-200 ease-in-out',
          collapsed ? 'h-0 opacity-0 mb-0 overflow-hidden' : 'h-auto opacity-100 mb-2 px-3'
        )}>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/55 whitespace-nowrap">
            Facilities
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

        {/* Staff Notice Widget - Only visible when expanded */}
        <div className={cn(
          'transition-all duration-200 ease-in-out overflow-hidden mb-4',
          collapsed ? 'h-0 opacity-0 mb-0' : 'h-auto opacity-100 px-3'
        )}>
          <div className="bg-sidebar-accent/65 backdrop-blur-lg rounded-xl p-3 border border-sidebar-border relative">
             <div className="flex items-center gap-2 mb-1.5">
                <Warning className="h-4 w-4 text-accent" stroke={2.5} />
                <span className="font-semibold text-accent text-xs">Staff Notice</span>
             </div>
             <p className="text-[10px] text-sidebar-foreground/80 leading-relaxed">
                Spill kit required for 3rd floor ICU hallway.
             </p>
          </div>
        </div>

        <ul className={cn('space-y-1', !collapsed && 'mt-2')}>
          {navItems.map((item) => (
            <NavItem 
              key={item.href} 
              href={item.href}
              label={item.label}
              icon={item.icon}
              variant={item.variant}
              badge={item.badge}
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
                      <AvatarImage src={undefined} alt={profile?.full_name || 'Bob Maintenance'} />
                      <AvatarFallback className="bg-accent text-[10px] font-medium text-white">
                        {getInitials(profile?.full_name)}
                      </AvatarFallback>
                    </Avatar>
                  </span>
                }
              />
              <TooltipContent side="right" sideOffset={12}>{profile?.full_name || 'Bob Maintenance'}</TooltipContent>
            </Tooltip>
          ) : (
            <>
              <div className="flex items-center min-w-0">
                 <Avatar className="h-7 w-7 shrink-0 mr-2">
                  <AvatarImage src={undefined} alt={profile?.full_name || 'Bob Maintenance'} />
                  <AvatarFallback className="bg-accent text-[10px] font-medium text-white">
                    {getInitials(profile?.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0 pr-2">
                  <span className={cn('text-xs font-medium text-sidebar-foreground truncate leading-tight w-[100px]')}>
                    {profile?.full_name || 'Bob Maintenance'}
                  </span>
                  <span className={cn('text-[10px] text-accent truncate capitalize leading-tight w-[100px]')}>
                    {profile?.role || 'On Duty'}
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
