"use client"

import { Suspense, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, AlertCircle, Link2 } from "lucide-react"

function WhoopCallbackContent() {
  const searchParams = useSearchParams()

  const code = searchParams.get("code")
  const state = searchParams.get("state")
  const error = searchParams.get("error")
  const errorDescription = searchParams.get("error_description")

  const status = useMemo(() => {
    if (error) return "error" as const
    if (code) return "received" as const
    return "waiting" as const
  }, [code, error])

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

        {status === "received" && (
          <div className="flex flex-col gap-3 rounded-md border border-teal/30 bg-teal/10 px-4 py-3">
            <div className="flex items-start gap-2 text-teal">
              <CheckCircle2 className="size-4 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">Authorization received</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  WHOOP redirected here successfully. Token exchange with the ApexSync API will
                  complete once live WHOOP integration is enabled for this environment.
                </p>
              </div>
            </div>
            {state && (
              <p className="text-[10px] text-muted-foreground break-all">
                state: {state}
              </p>
            )}
          </div>
        )}

        {status === "error" && (
          <div className="flex items-start gap-2 rounded-md border border-red/30 bg-red/10 px-4 py-3 text-red">
            <AlertCircle className="size-4 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium">Authorization failed</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {errorDescription || error || "WHOOP returned an error during connect."}
              </p>
            </div>
          </div>
        )}

        {status === "waiting" && (
          <div className="rounded-md border border-border bg-muted/20 px-4 py-3">
            <p className="text-sm font-medium text-foreground">Callback endpoint ready</p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              This public URL is registered as the WHOOP OAuth redirect. When an athlete authorizes
              ApexSync in WHOOP, they will land here with an authorization code.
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
