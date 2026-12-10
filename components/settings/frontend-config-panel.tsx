"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Globe } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { getAppConfig, type AppConfigGroup } from "@/lib/api"
import { ConfigFieldsForm } from "@/components/settings/config-fields-form"

export function FrontendConfigPanel() {
  const [groups, setGroups] = useState<AppConfigGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const result = await getAppConfig(["app"])
    if (!result.success || !result.data) {
      setError(result.error || "Unable to load app URL config")
      setGroups([])
      setLoading(false)
      return
    }
    setGroups(result.data.groups)
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const appGroups = useMemo(() => groups.filter((g) => g.id === "app"), [groups])

  if (loading) {
    return <p className="text-xs text-muted-foreground">Loading app URL config…</p>
  }

  return (
    <Card className="p-6 bg-card text-card-foreground border-border">
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <h2 className="text-sm font-semibold text-foreground">App URLs</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Frontend origin, backend/API origin, and extra CORS origins — stored in the database
            (not hardcoded). WHOOP callback falls back to{" "}
            <code>{"{Frontend URL}/oauth/whoop/callback"}</code> when redirect URI is empty.
          </p>
        </div>
        <Globe className="size-4 text-muted-foreground shrink-0 mt-0.5" />
      </div>

      <Separator className="bg-border my-4" />

      {error ? (
        <p className="text-xs text-red">{error}</p>
      ) : appGroups.length ? (
        <ConfigFieldsForm
          key={appGroups.map((g) => g.fields.map((f) => f.value).join()).join()}
          groups={appGroups}
          onSaved={setGroups}
        />
      ) : (
        <p className="text-xs text-muted-foreground">No app URL fields available.</p>
      )}
    </Card>
  )
}
