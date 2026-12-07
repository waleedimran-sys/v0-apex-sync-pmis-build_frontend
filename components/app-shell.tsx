"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { useAuth } from "@/lib/auth"

const PUBLIC_PATHS = new Set([
  "/login",
  "/accept-invite",
  "/privacy",
  "/privacy-policy",
  "/oauth/whoop/callback",
])
const AUTH_ENTRY_PATHS = new Set(["/login", "/accept-invite"])

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { isAuthenticated, loading } = useAuth()
  const isPublic = PUBLIC_PATHS.has(pathname)

  useEffect(() => {
    if (loading) return
    if (!isAuthenticated && !isPublic) {
      router.replace("/login")
      return
    }
    if (isAuthenticated && AUTH_ENTRY_PATHS.has(pathname)) {
      router.replace("/")
    }
  }, [loading, isAuthenticated, isPublic, pathname, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Connecting to ApexSync…
      </div>
    )
  }

  if (isPublic) {
    return <>{children}</>
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Redirecting to login…
      </div>
    )
  }

  return (
    <>
      <AppSidebar />
      <div className="pl-14 min-h-screen flex flex-col">
        <TopBar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </>
  )
}
