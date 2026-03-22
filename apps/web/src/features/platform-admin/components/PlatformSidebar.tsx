'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChartBar, Buildings, Users, GearSix, SignOut } from '@phosphor-icons/react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { useSignOut } from '@/features/auth/hooks/useSignOut'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { label: 'Overview', icon: ChartBar, href: '/platform' },
  { label: 'Hospitals', icon: Buildings, href: '/platform/hospitals' },
  { label: 'Users', icon: Users, href: '/platform/users' },
  { label: 'Settings', icon: GearSix, href: '/platform/settings' },
]

export function PlatformSidebar() {
  const pathname = usePathname()
  const { signOut, isSigningOut } = useSignOut('/login')

  const isActive = (href: string) =>
    href === '/platform'
      ? pathname === '/platform'
      : pathname === href || pathname.startsWith(href + '/')

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-semibold">
            K
          </div>
          <span className="font-semibold text-sidebar-foreground">Platform</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Admin</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0">
              {NAV_ITEMS.map(({ label, icon: Icon, href }) => {
                const active = isActive(href)
                return (
                  <SidebarMenuItem key={href}>
                    <Link
                      href={href}
                      className={cn(
                        'flex items-center rounded-[10px] py-1 pl-3 pr-3 text-sm transition-all duration-200 ease-in-out w-full overflow-hidden',
                        active
                          ? 'text-sidebar-foreground'
                          : 'text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground'
                      )}
                    >
                      <span
                        className={cn(
                          'inline-flex items-center justify-center rounded-md transition-all duration-200 shrink-0',
                          active ? 'bg-sidebar-accent text-sidebar-foreground p-1' : 'p-1'
                        )}
                      >
                        <Icon size={16} weight={active ? 'fill' : 'regular'} />
                      </span>
                      <span className={cn('ml-3 overflow-hidden whitespace-nowrap', active && 'font-medium')}>
                        {label}
                      </span>
                    </Link>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <button
          type="button"
          onClick={signOut}
          disabled={isSigningOut}
          className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/75 px-2 py-2 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground disabled:opacity-50"
        >
          <SignOut size={16} />
          {isSigningOut ? 'Signing out…' : 'Sign out'}
        </button>
      </SidebarFooter>
    </Sidebar>
  )
}
