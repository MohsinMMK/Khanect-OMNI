'use client'

import { useState, useRef, useLayoutEffect, useCallback, useEffect, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  RiHomeLine, RiHomeFill,
  RiCalendarScheduleLine, RiCalendarScheduleFill,
  RiGroupLine, RiGroupFill,
  RiBarChartBoxLine, RiBarChartBoxFill,
  RiGraduationCapLine, RiGraduationCapFill,
  RiFileTextLine, RiFileTextFill,
  RiChat3Line, RiChat3Fill,
  RiBankCardLine, RiBankCardFill,
  RiFolderOpenLine, RiFolderOpenFill,
  RiSettings3Line,
  RiLogoutBoxRLine,
  RiUserLine,
  RiSunLine,
  RiMoonLine,
  RiExpandUpDownLine,
  RiSideBarLine,
} from '@remixicon/react'
import type { RemixiconComponentType } from '@remixicon/react'
import { useSignOut } from '@/features/auth/hooks/useSignOut'
import { cn } from '@/lib/utils'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { Menu, MenuTrigger, MenuPopup, MenuItem, MenuSeparator } from '@/components/ui/menu'
import { useTheme } from 'next-themes'
import gsap from 'gsap'

const STORAGE_KEY = 'sidebar-collapsed'
const EXPANDED_WIDTH = 200
const COLLAPSED_WIDTH = 64

type NavItemDef = { href: string; label: string; icon: RemixiconComponentType; activeIcon: RemixiconComponentType }

const generalItems: NavItemDef[] = [
  { href: '/dashboard', label: 'Dashboard', icon: RiHomeLine, activeIcon: RiHomeFill },
  { href: '/schedule', label: 'Schedule', icon: RiCalendarScheduleLine, activeIcon: RiCalendarScheduleFill },
  { href: '/patients', label: 'Patients', icon: RiGroupLine, activeIcon: RiGroupFill },
  { href: '/statistics', label: 'Statistics & reports', icon: RiBarChartBoxLine, activeIcon: RiBarChartBoxFill },
  { href: '/education', label: 'Education', icon: RiGraduationCapLine, activeIcon: RiGraduationCapFill },
  { href: '/articles', label: 'My articles', icon: RiFileTextLine, activeIcon: RiFileTextFill },
]

const toolsItems: NavItemDef[] = [
  { href: '/chats', label: 'Chats & calls', icon: RiChat3Line, activeIcon: RiChat3Fill },
  { href: '/billing', label: 'Billing', icon: RiBankCardLine, activeIcon: RiBankCardFill },
  { href: '/documents', label: 'Documents base', icon: RiFolderOpenLine, activeIcon: RiFolderOpenFill },
]

/** Label animation classes shared across nav items, logo text, and bottom area */
function labelClasses(collapsed: boolean, ml = 'ml-3') {
  return cn(
    'overflow-hidden whitespace-nowrap transition-all duration-200 ease-in-out',
    collapsed ? 'max-w-0 opacity-0 ml-0' : `max-w-[200px] opacity-100 ${ml}`
  )
}

/** Standalone NavItem – extracted outside Sidebar to avoid re-creation every render */
function subscribeNoop() {
  return () => {}
}

function useIsClient() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false)
}

function NavItem({
  href,
  label,
  icon: Icon,
  activeIcon: ActiveIcon,
  collapsed,
  active,
}: {
  href: string
  label: string
  icon: RemixiconComponentType
  activeIcon: RemixiconComponentType
  collapsed: boolean
  active: boolean
}) {
  const DisplayIcon = active ? ActiveIcon : Icon
  const link = (
    <Link
      href={href}
      className={cn(
        'flex items-center rounded-[10px] py-2 text-sm transition-all duration-200 ease-in-out overflow-hidden',
        collapsed ? 'w-9 mx-auto justify-center' : 'w-full pl-3 pr-3',
        active
          ? 'bg-sidebar-accent text-sidebar-foreground sidebar-tab-gel'
          : 'text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground'
      )}
    >
      <DisplayIcon size={18} className="shrink-0 transition-all duration-200" />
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
        <TooltipContent side="right" sideOffset={12}>{label}</TooltipContent>
      </Tooltip>
    </li>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { signOut, isSigningOut } = useSignOut()
  const { theme, setTheme } = useTheme()

  // Collapse state – initialize false to avoid SSR/hydration mismatch
  const [collapsed, setCollapsed] = useState(false)
  const mounted = useIsClient()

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
            General
          </p>
          <button
            onClick={toggleCollapsed}
            className="shrink-0 rounded-lg p-1.5 transition-all duration-200 text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-accent/60"
            title="Collapse sidebar"
            type="button"
          >
            <RiSideBarLine size={18} />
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
              <RiSideBarLine size={18} className="rotate-180" />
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
      <div className={cn('pb-2', collapsed ? 'px-1.5' : 'px-1')}>
        {/* Account card with menu – deferred to client to avoid Base UI hydration ID mismatch */}
        {mounted ? <Menu>
          <MenuTrigger
            className={cn(
              'flex w-full cursor-pointer items-center rounded-[10px] border border-sidebar-border bg-sidebar-accent/75 backdrop-blur-lg py-2 transition-all duration-200 ease-in-out',
              collapsed ? 'w-9 mx-auto justify-center' : 'pl-2 pr-2 justify-between'
            )}
          >
            <div className="flex items-center">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/30 text-xs font-medium text-sidebar-foreground">
                MK
              </span>
              <span className={cn('text-sm font-medium text-sidebar-foreground', labelClasses(collapsed, 'ml-2'))}>
                My Account
              </span>
            </div>
            <span
              className={cn(
                'overflow-hidden transition-all duration-200 ease-in-out text-sidebar-foreground/55',
                collapsed ? 'max-w-0 opacity-0' : 'max-w-6 opacity-100'
              )}
            >
              <RiExpandUpDownLine size={16} />
            </span>
          </MenuTrigger>
          <MenuPopup side={collapsed ? 'right' : 'top'} align="center" sideOffset={8}>
            <MenuItem
              closeOnClick
              onClick={() => router.push('/settings/profile')}
            >
              <RiUserLine size={16} className="shrink-0" />
              Profile
            </MenuItem>
            <MenuItem
              closeOnClick
              onClick={() => router.push('/settings')}
            >
              <RiSettings3Line size={16} className="shrink-0" />
              Settings
            </MenuItem>
            <MenuItem
              closeOnClick={false}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? (
                <RiSunLine size={16} className="shrink-0" />
              ) : (
                <RiMoonLine size={16} className="shrink-0" />
              )}
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </MenuItem>
            <MenuSeparator />
            <MenuItem
              closeOnClick
              onClick={() => signOut()}
              disabled={isSigningOut}
            >
              <RiLogoutBoxRLine size={16} className="shrink-0" />
              Log out
            </MenuItem>
          </MenuPopup>
        </Menu> : (
          <div className={cn(
            'flex items-center rounded-[10px] border border-sidebar-border bg-sidebar-accent/75 backdrop-blur-lg py-2 transition-all duration-200 ease-in-out',
            collapsed ? 'w-9 mx-auto justify-center' : 'pl-2 pr-2 justify-between'
          )}>
            <div className="flex items-center">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/30 text-xs font-medium text-sidebar-foreground">
                MK
              </span>
              <span className={cn('text-sm font-medium text-sidebar-foreground', labelClasses(collapsed, 'ml-2'))}>
                My Account
              </span>
            </div>
            <span className={cn(
              'overflow-hidden transition-all duration-200 ease-in-out text-sidebar-foreground/55',
              collapsed ? 'max-w-0 opacity-0' : 'max-w-6 opacity-100'
            )}>
              <RiExpandUpDownLine size={16} />
            </span>
          </div>
        )}
      </div>
    </aside>
  )
}
