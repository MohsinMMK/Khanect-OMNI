'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Users,
  UserSearch,
  Calendar,
  Settings,
  LogOut,
  Activity,
  Search
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useTenant } from '@/context/TenantContext'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/provider', label: 'My Patients', icon: Users },
  { href: '/provider/patients', label: 'Patients', icon: UserSearch },
  { href: '/provider/schedule', label: 'Schedule', icon: Calendar },
  { href: '/provider/settings', label: 'Settings', icon: Settings },
]

export function ProviderSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { tenant, profile } = useTenant()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U'
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-52 bg-sidebar flex flex-col">
      {/* Logo / Brand */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-sidebar-border">
        <div className="h-8 w-8 rounded-lg bg-accent-green flex items-center justify-center">
          <Activity className="h-4 w-4 text-sidebar" />
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-sidebar-foreground text-xs">
            {tenant?.name || 'Khanect Omni'}
          </span>
          <span className="text-[10px] text-sidebar-foreground/60">Provider</span>
        </div>
      </div>

      {/* Quick Patient Search */}
      <div className="px-3 py-3 border-b border-sidebar-border">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-sidebar-foreground/50" />
          <input
            type="text"
            placeholder="Search patients..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-sidebar-accent rounded-lg text-sidebar-foreground placeholder:text-sidebar-foreground/50 border-0 focus:outline-none focus:ring-1 focus:ring-accent-green"
          />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 overflow-y-auto scrollbar-thin">
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/provider' && pathname.startsWith(item.href))
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-accent-green'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User Section - Compact */}
      <div className="p-2 border-t border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Avatar className="h-7 w-7">
            <AvatarImage src={undefined} alt={profile?.full_name || 'User'} />
            <AvatarFallback className="bg-accent-green text-sidebar text-[10px] font-medium">
              {getInitials(profile?.full_name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-sidebar-foreground truncate">
              {profile?.full_name || 'User'}
            </p>
            <p className="text-[10px] text-sidebar-foreground/60 truncate capitalize">
              {profile?.role || 'Provider'}
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="p-1.5 rounded-lg text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
            title="Sign Out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
