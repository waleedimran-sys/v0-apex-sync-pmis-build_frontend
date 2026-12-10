"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { KeyRound } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { getAppConfig, updateAppConfig, type AppConfigGroup } from "@/lib/api"
import { cn } from "@/lib/utils"

export function EnvironmentConfigPanel() {
  const [groups, setGroups] = useState<AppConfigGroup[]>([])
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const result = await getAppConfig()
    if (!result.success || !result.data) {
      setError(result.error || "Unable to load environment config")
      setGroups([])
      setLoading(false)
      return
    }
    setGroups(result.data.groups)
    const next: Record<string, string> = {}
    for (const group of result.data.groups) {
      for (const field of group.fields) {
        next[field.key] = field.value
      }
    }
    setDraft(next)
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const dirtyKeys = useMemo(() => {
    const dirty = new Set<string>()
    for (const group of groups) {
      for (const field of group.fields) {
        if (field.readOnly) continue
        if ((draft[field.key] ?? "") !== field.value) dirty.add(field.key)
      }
    }
    return dirty
  }, [draft, groups])

  async function handleSave() {
    if (dirtyKeys.size === 0) return
    setSaving(true)
    setError(null)
    setSaved(false)

    const values: Record<string, string> = {}
    for (const key of dirtyKeys) values[key] = draft[key] ?? ""

    const result = await updateAppConfig(values)
    setSaving(false)
    if (!result.success || !result.data) {
      setError(result.error || "Failed to save configuration")
      return
    }
    setGroups(result.data.groups)
    const next: Record<string, string> = {}
    for (const group of result.data.groups) {
      for (const field of group.fields) next[field.key] = field.value
    }
    setDraft(next)
    setSaved(true)
  }

  if (loading) {
    return <p className="text-xs text-muted-foreground">Loading environment config…</p>
  }

  return (
    <Card className="p-6 bg-card text-card-foreground border-border">
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Environment / API config</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Admin-managed settings (same keys as backend <code>.env</code>). Values saved here
            override env at runtime. Secrets stay masked until you paste a new value.
          </p>
        </div>
        <KeyRound className="size-4 text-muted-foreground shrink-0 mt-0.5" />
      </div>

      <Separator className="bg-border my-4" />

      <div className="flex flex-col gap-6">
        {groups.map((group) => (
          <section key={group.id} className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {group.label}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.fields.map((field) => (
                <div key={field.key} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor={field.key} className="text-[11px] text-foreground">
                      {field.label}
                    </Label>
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[9px] h-4 px-1.5",
                        field.source === "database"
                          ? "border-teal/40 text-teal"
                          : "text-muted-foreground",
                      )}
                    >
                      {field.readOnly ? "read-only" : field.source}
                    </Badge>
                  </div>
                  {field.secret ? (
                    <PasswordInput
                      id={field.key}
                      value={draft[field.key] ?? ""}
                      disabled={field.readOnly || saving}
                      autoComplete="off"
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="h-8 text-xs bg-secondary text-secondary-foreground border-border font-mono"
                    />
                  ) : (
                    <Input
                      id={field.key}
                      value={draft[field.key] ?? ""}
                      disabled={field.readOnly || saving}
                      type="text"
                      autoComplete="off"
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="h-8 text-xs bg-secondary text-secondary-foreground border-border font-mono"
                    />
                  )}
                  {field.description && (
                    <p className="text-[10px] text-muted-foreground">{field.description}</p>
                  )}
                  <p className="text-[10px] text-muted-foreground font-mono">{field.key}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {error && <p className="mt-4 text-xs text-red">{error}</p>}
      {saved && <p className="mt-4 text-xs text-teal">Configuration saved.</p>}

      <div className="mt-5 flex justify-end">
        <Button
          size="sm"
          className="h-8 text-xs"
          disabled={saving || dirtyKeys.size === 0}
          onClick={() => void handleSave()}
        >
          {saving
            ? "Saving…"
            : dirtyKeys.size === 0
              ? "Save changes"
              : `Save ${dirtyKeys.size} change${dirtyKeys.size === 1 ? "" : "s"}`}
        </Button>
      </div>
    </Card>
  )
}
