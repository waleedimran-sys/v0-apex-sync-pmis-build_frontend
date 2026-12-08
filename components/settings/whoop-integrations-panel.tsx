"use client"

import { useCallback, useEffect, useState } from "react"
import { Link2, RefreshCw, Unplug } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  disconnectWhoopConnection,
  getWhoopStatus,
  startWhoopOAuth,
  syncWhoopAll,
  type WhoopStatusDto,
} from "@/lib/api"
import { cn } from "@/lib/utils"

function statusBadge(status: WhoopStatusDto["status"]) {
  switch (status) {
    case "connected":
      return "bg-teal/15 text-teal border-teal/30"
    case "error":
      return "bg-red/15 text-red border-red/30"
    default:
      return "border-border text-muted-foreground"
  }
}

export function WhoopIntegrationsPanel() {
  const [status, setStatus] = useState<WhoopStatusDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const result = await getWhoopStatus()
    if (!result.success || !result.data) {
      setError(result.error || "Unable to load WHOOP status")
      setStatus(null)
      setLoading(false)
      return
    }
    setStatus(result.data)
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function handleConnect() {
    setBusy(true)
    setError(null)
    setInfo(null)
    const result = await startWhoopOAuth()
    setBusy(false)
    if (!result.success || !result.data?.authorizeUrl) {
      setError(result.error || "Unable to start WHOOP OAuth")
      return
    }
    window.location.href = result.data.authorizeUrl
  }

  async function handleSync() {
    setBusy(true)
    setError(null)
    setInfo(null)
    const result = await syncWhoopAll()
    setBusy(false)
    if (!result.success) {
      setError(result.error || "Sync failed")
      return
    }
    setInfo(`Synced ${result.data?.synced ?? 0} WHOOP connection(s)`)
    await load()
  }

  async function handleDisconnect(id: string) {
    setBusy(true)
    setError(null)
    const result = await disconnectWhoopConnection(id)
    setBusy(false)
    if (!result.success) {
      setError(result.error || "Disconnect failed")
      return
    }
    setInfo("WHOOP connection removed")
    await load()
  }

  if (loading) {
    return <p className="text-xs text-muted-foreground">Loading WHOOP integration…</p>
  }

  return (
    <Card className="p-6 bg-card text-card-foreground border-border">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-1">WHOOP</h2>
          <p className="text-xs text-muted-foreground">
            Connect athlete WHOOP accounts via OAuth. Staff start the flow; athletes only consent
            on WHOOP (no ApexSync login).
          </p>
        </div>
        {status && (
          <Badge variant="outline" className={cn("text-[10px] h-5", statusBadge(status.status))}>
            {status.status}
          </Badge>
        )}
      </div>

      <Separator className="bg-border my-4" />

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Button
          size="sm"
          className="h-8 text-xs"
          disabled={busy || !status?.configured}
          onClick={() => void handleConnect()}
        >
          <Link2 className="size-3.5 mr-1.5" />
          Connect WHOOP
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-8 text-xs"
          disabled={busy || !status?.connectionCount}
          onClick={() => void handleSync()}
        >
          <RefreshCw className="size-3.5 mr-1.5" />
          Sync now
        </Button>
      </div>

      {status?.redirectUri && (
        <p className="text-[10px] text-muted-foreground mb-3 break-all">
          Redirect URI in use: {status.redirectUri}
        </p>
      )}

      {!status?.configured && (
        <p className="text-xs text-amber mb-3">
          WHOOP client credentials are missing on the API. Add WHOOP_CLIENT_ID / WHOOP_CLIENT_SECRET
          to the backend env.
        </p>
      )}

      {error && <p className="text-xs text-red mb-3">{error}</p>}
      {info && <p className="text-xs text-teal mb-3">{info}</p>}

      {status?.connections?.length ? (
        <div className="flex flex-col gap-2">
          {status.connections.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted/20 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground truncate">
                  {c.name || c.email || `WHOOP ${c.whoopUserId}`}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {c.athleteName ? `Athlete: ${c.athleteName}` : "Athlete pending link"} · Last sync:{" "}
                  {c.lastSyncedAt ? new Date(c.lastSyncedAt).toLocaleString() : "Never"}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-[10px] text-red hover:text-red"
                disabled={busy}
                onClick={() => void handleDisconnect(c.id)}
              >
                <Unplug className="size-3 mr-1" />
                Disconnect
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">No WHOOP accounts connected yet.</p>
      )}
    </Card>
  )
}
