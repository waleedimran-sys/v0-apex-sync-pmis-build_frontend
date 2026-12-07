"use client"

import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { ROLE_LABELS } from "@/lib/api"
import { NotificationsBell } from "@/components/notifications-bell"

export function TopBar() {
  const router = useRouter()
  const { user, logout } = useAuth()

  const initials = user
    ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() || "U"
    : "—"
  const displayName = user ? `${user.firstName} ${user.lastName}` : "…"
  const roleLabel = user?.roleName || (user ? ROLE_LABELS[user.role] ?? user.role : "")
  const orgName = user?.organization?.name ?? "Apex FC"

  const handleLogout = () => {
    logout()
    router.replace("/login")
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-foreground">ApexSync</span>
        <Separator orientation="vertical" className="h-5 bg-border" />
        <span className="text-sm text-muted-foreground">{orgName}</span>
      </div>
      <div className="flex items-center gap-3">
        <NotificationsBell />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2" aria-label="User menu">
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary/20 text-xs text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden items-start gap-0.5 text-left md:flex md:flex-col">
                <span className="text-xs font-medium text-foreground">
                  {displayName}
                </span>
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px] text-muted-foreground">
                  {roleLabel}
                </Badge>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 bg-popover text-popover-foreground">
            <DropdownMenuLabel className="text-foreground">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings" className="w-full cursor-pointer">
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
