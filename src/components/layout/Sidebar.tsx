'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BarChart3,
  GraduationCap,
  FileText,
  MessageSquare,
  CreditCard,
  FolderOpen,
  Settings,
  LogOut
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const generalItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/schedule', label: 'Schedule', icon: CalendarDays },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/analytics', label: 'Statistics & reports', icon: BarChart3 },
  { href: '/education', label: 'Education', icon: GraduationCap },
  { href: '/articles', label: 'My articles', icon: FileText },
]

const toolsItems = [
  { href: '/chats', label: 'Chats & calls', icon: MessageSquare },
  { href: '/billing', label: 'Billing', icon: CreditCard },
  { href: '/documents', label: 'Documents base', icon: FolderOpen },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/'
    }
    return pathname === href || pathname.startsWith(href + '/')
  }

  const NavItem = ({ href, label, icon: Icon }: { href: string; label: string; icon: typeof LayoutDashboard }) => (
    <li>
      <Link
        href={href}
        className={cn(
          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
          isActive(href)
            ? 'bg-sidebar-accent text-accent-pink'
            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
        )}
      >
        <Icon className="h-5 w-5" />
        {label}
      </Link>
    </li>
  )

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-sidebar flex flex-col">
      {/* Logo / Brand */}
      <div className="px-6 py-6">
        <span className="text-2xl font-bold text-white tracking-tight">
          intelly
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 overflow-y-auto scrollbar-thin">
        {/* General Section */}
        <div className="mb-6">
          <p className="px-3 mb-2 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider">
            General
          </p>
          <ul className="space-y-1">
            {generalItems.map((item) => (
              <NavItem key={item.href} {...item} />
            ))}
          </ul>
        </div>

        {/* Tools Section */}
        <div className="mb-6">
          <p className="px-3 mb-2 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider">
            Tools
          </p>
          <ul className="space-y-1">
            {toolsItems.map((item) => (
              <NavItem key={item.href} {...item} />
            ))}
          </ul>
        </div>
      </nav>

      {/* Log out Section */}
      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Log out
        </button>
      </div>
    </aside>
  )
}
