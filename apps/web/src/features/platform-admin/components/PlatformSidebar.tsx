'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChartBar, Buildings, Users, GearSix, SignOut } from '@phosphor-icons/react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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

  return (
    <Sidebar style={{ background: '#0a1209' }}>
      <SidebarHeader className="px-4 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
            K
          </span>
          <span className="text-sm font-semibold text-white/90">Platform Admin</span>
          <Badge
            variant="secondary"
            className="ml-auto shrink-0 text-[10px] font-medium px-1.5 py-0.5 bg-white/10 text-white/70 border-white/10"
          >
            Super Admin
          </Badge>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarMenu>
          {NAV_ITEMS.map(({ label, icon: Icon, href }) => {
            const isActive =
              href === '/platform'
                ? pathname === '/platform'
                : pathname === href || pathname.startsWith(href + '/')

            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  isActive={isActive}
                  render={
                    <Link href={href}>
                      <Icon size={16} weight={isActive ? 'fill' : 'regular'} />
                      {label}
                    </Link>
                  }
                  className={cn(
                    'gap-2.5 text-white/60 hover:text-white hover:bg-white/8',
                    isActive && 'bg-white/10 text-white font-medium'
                  )}
                />
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="px-3 py-3">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2.5 text-white/50 hover:text-white hover:bg-white/8 px-2"
          onClick={signOut}
          disabled={isSigningOut}
        >
          <SignOut size={16} />
          {isSigningOut ? 'Signing out…' : 'Sign out'}
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}
