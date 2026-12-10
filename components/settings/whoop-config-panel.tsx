"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Watch } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { getAppConfig, type AppConfigGroup } from "@/lib/api"
import { ConfigFieldsForm } from "@/components/settings/config-fields-form"
import { WhoopIntegrationsPanel } from "@/components/settings/whoop-integrations-panel"

export function WhoopConfigPanel() {
  const [groups, setGroups] = useState<AppConfigGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const result = await getAppConfig(["whoop"])
    if (!result.success || !result.data) {
      setError(result.error || "Unable to load WHOOP config")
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

  const whoopGroups = useMemo(() => groups.filter((g) => g.id === "whoop"), [groups])

  return (
    <div className="space-y-4">
      <Card className="p-6 bg-card text-card-foreground border-border">
        <div className="flex items-start justify-between gap-3 mb-1">
          <div>
            <h2 className="text-sm font-semibold text-foreground">WHOOP Config</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Developer app credentials and OAuth settings stored in the database.
            </p>
          </div>
          <Watch className="size-4 text-muted-foreground shrink-0 mt-0.5" />
        </div>

        <Separator className="bg-border my-4" />

        {loading ? (
          <p className="text-xs text-muted-foreground">Loading WHOOP config…</p>
        ) : error ? (
          <p className="text-xs text-red">{error}</p>
        ) : whoopGroups.length ? (
          <ConfigFieldsForm
            key={whoopGroups.map((g) => g.fields.map((f) => f.value).join()).join()}
            groups={whoopGroups}
            onSaved={setGroups}
          />
        ) : (
          <p className="text-xs text-muted-foreground">No WHOOP fields available.</p>
        )}
      </Card>

      <WhoopIntegrationsPanel />
    </div>
  )
}
