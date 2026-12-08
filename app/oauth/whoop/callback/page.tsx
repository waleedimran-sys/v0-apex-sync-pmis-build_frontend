"use client"

import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AlertCircle, CheckCircle2, Link2, Loader2 } from "lucide-react"
import { completeWhoopOAuth } from "@/lib/api"

function WhoopCallbackContent() {
  const searchParams = useSearchParams()
  const ran = useRef(false)

  const code = searchParams.get("code")
  const state = searchParams.get("state")
  const error = searchParams.get("error")
  const errorDescription = searchParams.get("error_description")

  const [status, setStatus] = useState<"waiting" | "exchanging" | "received" | "error">(
    error ? "error" : code ? "exchanging" : "waiting",
  )
  const [message, setMessage] = useState<string | null>(
    errorDescription || error || null,
  )
  const [athleteId, setAthleteId] = useState<string | null>(null)

  useEffect(() => {
    if (ran.current) return
    if (error || !code || !state) return
    ran.current = true

    void (async () => {
      setStatus("exchanging")
      const result = await completeWhoopOAuth(code, state)
      if (!result.success || !result.data) {
        setStatus("error")
        setMessage(result.error || "Failed to complete WHOOP authorization")
        return
      }
      setAthleteId(result.data.athleteId)
      setStatus("received")
      setMessage(
        result.data.email
          ? `Connected ${result.data.email}`
          : `Connected WHOOP user ${result.data.whoopUserId}`,
      )
    })()
  }, [code, state, error])

  const title = useMemo(() => {
    if (status === "exchanging") return "Connecting WHOOP…"
    if (status === "received") return "Authorization complete"
    if (status === "error") return "Authorization failed"
    return "Callback endpoint ready"
  }, [status])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-primary/15">
            <Link2 className="size-5 text-primary" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-foreground">WHOOP connection</h1>
            <p className="text-xs text-muted-foreground">ApexSync PMIS OAuth callback</p>
          </div>
        </div>

        {status === "exchanging" && (
          <div className="flex items-start gap-2 rounded-md border border-border bg-muted/20 px-4 py-3">
            <Loader2 className="size-4 mt-0.5 shrink-0 animate-spin text-muted-foreground" />
            <div>
              <p className="text-sm font-medium text-foreground">{title}</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Exchanging authorization code and syncing recovery / strain / sleep metrics…
              </p>
            </div>
          </div>
        )}

        {status === "received" && (
          <div className="flex flex-col gap-3 rounded-md border border-teal/30 bg-teal/10 px-4 py-3">
            <div className="flex items-start gap-2 text-teal">
              <CheckCircle2 className="size-4 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {message}. Live WHOOP metrics are now available in ApexSync.
                </p>
              </div>
            </div>
            {athleteId && (
              <Link
                href="/athletes"
                className="text-xs text-primary hover:underline underline-offset-2"
              >
                View athletes
              </Link>
            )}
          </div>
        )}

        {status === "error" && (
          <div className="flex items-start gap-2 rounded-md border border-red/30 bg-red/10 px-4 py-3 text-red">
            <AlertCircle className="size-4 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium">{title}</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {message || "WHOOP returned an error during connect."}
              </p>
            </div>
          </div>
        )}

        {status === "waiting" && (
          <div className="rounded-md border border-border bg-muted/20 px-4 py-3">
            <p className="text-sm font-medium text-foreground">{title}</p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              This public URL is registered as the WHOOP OAuth redirect. Start Connect WHOOP from
              Settings → Data Sources.
            </p>
          </div>
        )}

        <p className="mt-5 text-[11px] text-muted-foreground leading-relaxed">
          Athletes do not create ApexSync logins. They only authorize data sharing on WHOOP; staff
          use ApexSync with invite-only accounts.
        </p>

        <div className="mt-4 flex items-center gap-3 text-xs">
          <Link href="/privacy" className="text-primary hover:underline underline-offset-2">
            Privacy Policy
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/settings" className="text-primary hover:underline underline-offset-2">
            Settings
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/login" className="text-primary hover:underline underline-offset-2">
            Staff sign in
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function WhoopOAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
          Completing WHOOP redirect…
        </div>
      }
    >
      <WhoopCallbackContent />
    </Suspense>
  )
}
