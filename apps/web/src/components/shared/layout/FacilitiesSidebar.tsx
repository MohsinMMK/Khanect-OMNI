'use client'

import { useState, useRef, useLayoutEffect, useCallback, useEffect, useSyncExternalStore, type ComponentPropsWithoutRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  RiHomeLine, RiHomeFill,
  RiCalendarScheduleLine, RiCalendarScheduleFill,
  RiFolderOpenLine, RiFolderOpenFill,
  RiBarChartBoxLine, RiBarChartBoxFill,
  RiChat3Line, RiChat3Fill,
  RiSettings3Line,
  RiLogoutBoxRLine,
  RiUserLine,
  RiSunLine,
  RiMoonLine,
  RiExpandUpDownLine,
  RiSideBarLine,
} from '@remixicon/react'
import type { RemixiconComponentType } from '@remixicon/react'
import { useTenant } from '@/features/auth/context/TenantContext'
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

const navItems: NavItemDef[] = [
  { href: '/facilities', label: 'My Jobs', icon: RiHomeLine, activeIcon: RiHomeFill },
  { href: '/facilities/schedule', label: 'Schedule', icon: RiCalendarScheduleLine, activeIcon: RiCalendarScheduleFill },
  { href: '/facilities/map', label: 'Location Map', icon: RiFolderOpenLine, activeIcon: RiFolderOpenFill },
  { href: '/facilities/history', label: 'History', icon: RiBarChartBoxLine, activeIcon: RiBarChartBoxFill },
  { href: '/facilities/alerts', label: 'Alerts', icon: RiChat3Line, activeIcon: RiChat3Fill },
]

function labelClasses(collapsed: boolean, ml = 'ml-3') {
  return cn(
    'overflow-hidden whitespace-nowrap transition-all duration-200 ease-in-out',
    collapsed ? 'max-w-0 opacity-0 ml-0' : `max-w-[200px] opacity-100 ${ml}`
  )
}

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

type FacilitiesSidebarProps = ComponentPropsWithoutRef<'aside'>

export function FacilitiesSidebar({ className, ...props }: FacilitiesSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { signOut, isSigningOut } = useSignOut()
  const { profile } = useTenant()
  const { theme, setTheme } = useTheme()

  const [collapsed, setCollapsed] = useState(false)
  const mounted = useIsClient()
  const sidebarRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'true') {
      setTimeout(() => setCollapsed(true), 0)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(collapsed))
  }, [collapsed])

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
    if (href === '/facilities') {
      return pathname === '/facilities'
    }
    return pathname === href || pathname.startsWith(href + '/')
  }, [pathname])

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'FC'
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <aside
      ref={sidebarRef}
      className={cn('flex h-full flex-col border-r border-sidebar-border bg-sidebar/70 backdrop-blur-2xl backdrop-saturate-150 sidebar-gel-shade py-2 shrink-0 overflow-hidden', className)}
      style={{ width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
      {...props}
    >
      <nav className={cn('flex-1 overflow-y-auto overflow-x-hidden pt-2', collapsed ? 'px-1.5' : 'px-2')}>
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
            <RiSideBarLine size={18} />
          </button>
        </div>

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
          {navItems.map((item) => (
            <NavItem key={item.href} {...item} collapsed={collapsed} active={isActive(item.href)} />
          ))}
        </ul>
      </nav>

      <div className={cn('pb-2', collapsed ? 'px-1.5' : 'px-1')}>
        {mounted ? <Menu>
          <MenuTrigger
            className={cn(
              'flex w-full cursor-pointer items-center rounded-[10px] border border-sidebar-border bg-sidebar-accent/75 backdrop-blur-lg py-2 transition-all duration-200 ease-in-out',
              collapsed ? 'w-9 mx-auto justify-center' : 'pl-2 pr-2 justify-between'
            )}
          >
            <div className="flex items-center">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/30 text-xs font-medium text-sidebar-foreground">
                {getInitials(profile?.full_name)}
              </span>
              <span className={cn('text-sm font-medium text-sidebar-foreground', labelClasses(collapsed, 'ml-2'))}>
                {profile?.full_name || 'My Account'}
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
              onClick={() => router.push('/facilities')}
            >
              <RiUserLine size={16} className="shrink-0" />
              Profile
            </MenuItem>
            <MenuItem
              closeOnClick
              onClick={() => router.push('/facilities/settings')}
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
                {getInitials(profile?.full_name)}
              </span>
              <span className={cn('text-sm font-medium text-sidebar-foreground', labelClasses(collapsed, 'ml-2'))}>
                {profile?.full_name || 'My Account'}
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
