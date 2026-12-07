"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutGrid,
  Users,
  Upload,
  History,
  Bell,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAuth } from "@/lib/auth"
import type { Permission } from "@/lib/api"

const navItems: Array<{
  href: string
  label: string
  icon: typeof LayoutGrid
  permission: Permission
}> = [
  { href: "/", label: "Dashboard", icon: LayoutGrid, permission: "dashboard:view" },
  { href: "/upload", label: "Upload Data", icon: Upload, permission: "upload:view" },
  { href: "/athletes", label: "Athletes", icon: Users, permission: "athletes:view" },
  { href: "/log", label: "Decision Log", icon: History, permission: "log:view" },
  { href: "/alerts", label: "Alerts", icon: Bell, permission: "alerts:view" },
  { href: "/settings", label: "Settings", icon: Settings, permission: "settings:notifications" },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { user } = useAuth()
  const [expanded, setExpanded] = useState(false)

  const visibleItems = useMemo(() => {
    const permissions = user?.permissions ?? []
    return navItems.filter((item) => {
      if (item.href === "/settings") {
        return permissions.some((p) => p.startsWith("settings:"))
      }
      return permissions.includes(item.permission)
    })
  }, [user?.permissions])

  return (
    <aside
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-sidebar-border bg-sidebar transition-all duration-200",
        expanded ? "w-52" : "w-14"
      )}
    >
      <div className="flex h-14 items-center px-3.5">
        <div className="flex size-7 items-center justify-center rounded-md bg-primary">
          <span className="text-xs font-bold text-primary-foreground">A</span>
        </div>
        {expanded && (
          <span className="ml-2.5 text-sm font-semibold text-foreground whitespace-nowrap">
            ApexSync
          </span>
        )}
      </div>
      <Separator className="bg-sidebar-border" />
      <nav className="flex flex-1 flex-col gap-1 px-2 py-3" role="navigation" aria-label="Main navigation">
        {visibleItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href)
          const Icon = item.icon

          const linkContent = (
            <Link
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {expanded && (
                <span className="whitespace-nowrap">{item.label}</span>
              )}
              {!expanded && (
                <span className="sr-only">{item.label}</span>
              )}
            </Link>
          )

          if (expanded) return <div key={item.href}>{linkContent}</div>

          return (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          )
        })}
      </nav>
    </aside>
  )
}
