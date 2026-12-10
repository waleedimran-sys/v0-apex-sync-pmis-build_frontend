"use client"

import { FormEvent, Suspense, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { acceptInvite } from "@/lib/api"
import { useAuth } from "@/lib/auth"

function AcceptInviteForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { refreshUser } = useAuth()
  const tokenFromUrl = useMemo(() => searchParams.get("token") ?? "", [searchParams])

  const [token, setToken] = useState(tokenFromUrl)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }
    if (!token.trim()) {
      setError("Invite token is missing.")
      return
    }

    setSubmitting(true)
    const result = await acceptInvite(token.trim(), password)
    setSubmitting(false)

    if (!result.success) {
      setError(result.error || "Unable to accept invite")
      return
    }

    setSuccess(true)
    await refreshUser()
    setTimeout(() => router.replace("/"), 800)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-10 items-center justify-center rounded-md bg-primary">
            <span className="text-sm font-bold text-primary-foreground">A</span>
          </div>
          <h1 className="text-lg font-semibold text-foreground">Accept invite</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Set your password to activate your ApexSync account
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-border bg-card p-5 flex flex-col gap-4"
        >
          {!tokenFromUrl && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="token" className="text-xs">
                Invite token
              </Label>
              <Input
                id="token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="h-9 text-sm bg-secondary border-border"
                required
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password" className="text-xs">
              New password
            </Label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-9 text-sm bg-secondary border-border"
              required
              minLength={8}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="confirm" className="text-xs">
              Confirm password
            </Label>
            <PasswordInput
              id="confirm"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-9 text-sm bg-secondary border-border"
              required
              minLength={8}
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red/30 bg-red/10 px-3 py-2 text-xs text-red">
              <AlertCircle className="size-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2 rounded-md border border-teal/30 bg-teal/10 px-3 py-2 text-xs text-teal">
              <CheckCircle2 className="size-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              <span>Account activated. Redirecting…</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={submitting || success}
            className="h-9 text-sm bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {submitting ? "Activating…" : "Activate account"}
          </Button>
        </form>
      </div>
    </div>
  )
}

export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
          Loading invite…
        </div>
      }
    >
      <AcceptInviteForm />
    </Suspense>
  )
}
