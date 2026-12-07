"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotificationDto,
} from "@/lib/api"
import { cn } from "@/lib/utils"

export function NotificationsBell() {
  const [items, setItems] = useState<AppNotificationDto[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const refresh = useCallback(async () => {
    const result = await listNotifications()
    if (!result.success || !result.data) return
    setItems(result.data.items)
    setUnreadCount(result.data.unreadCount)
  }, [])

  useEffect(() => {
    void refresh()
    const timer = setInterval(() => void refresh(), 30_000)
    return () => clearInterval(timer)
  }, [refresh])

  const handleOpenChange = (open: boolean) => {
    if (open) void refresh()
  }

  const handleItemClick = async (item: AppNotificationDto) => {
    if (!item.readAt) {
      const result = await markNotificationRead(item.id)
      if (result.success && result.data) {
        setItems(result.data.items)
        setUnreadCount(result.data.unreadCount)
      }
    }
  }

  const handleMarkAll = async () => {
    const result = await markAllNotificationsRead()
    if (result.success && result.data) {
      setItems(result.data.items)
      setUnreadCount(result.data.unreadCount)
    }
  }

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="View notifications"
        >
          <Bell className="size-4 text-muted-foreground" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 bg-popover text-popover-foreground">
        <DropdownMenuLabel className="flex items-center justify-between text-foreground">
          <span>Notifications</span>
          {unreadCount > 0 && (
            <button
              type="button"
              className="text-[10px] text-primary hover:underline"
              onClick={(e) => {
                e.preventDefault()
                void handleMarkAll()
              }}
            >
              Mark all read
            </button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.length === 0 && (
          <div className="px-2 py-6 text-center text-xs text-muted-foreground">
            No notifications yet
          </div>
        )}
        {items.slice(0, 8).map((item) => (
          <DropdownMenuItem key={item.id} asChild className="cursor-pointer">
            <Link
              href={item.link || "/alerts"}
              className="flex flex-col items-start gap-0.5 py-2"
              onClick={() => void handleItemClick(item)}
            >
              <span
                className={cn(
                  "text-xs font-medium",
                  item.readAt ? "text-muted-foreground" : "text-foreground",
                )}
              >
                {item.title}
              </span>
              <span className="text-[10px] text-muted-foreground line-clamp-2">
                {item.body}
              </span>
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/alerts" className="w-full cursor-pointer text-xs justify-center">
            View alerts
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
