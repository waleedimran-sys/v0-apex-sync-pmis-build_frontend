"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  listNotificationPreferences,
  updateNotificationPreferences,
  type NotificationPreferenceDto,
} from "@/lib/api"

export function NotificationPrefsPanel() {
  const [prefs, setPrefs] = useState<NotificationPreferenceDto[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      const result = await listNotificationPreferences()
      if (!result.success || !result.data) {
        setError(result.error || "Unable to load preferences")
        setLoading(false)
        return
      }
      setPrefs(result.data)
      setLoading(false)
    })()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSaved(false)
    const result = await updateNotificationPreferences(
      prefs.map((p) => ({
        type: p.type,
        inApp: p.inApp,
        email: p.email,
        slack: p.slack,
      })),
    )
    setSaving(false)
    if (!result.success || !result.data) {
      setError(result.error || "Failed to save preferences")
      return
    }
    setPrefs(result.data)
    setSaved(true)
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading notification preferences…</p>
  }

  return (
    <Card className="p-6 bg-card text-card-foreground border-border">
      <h2 className="text-sm font-semibold text-foreground mb-1">Notification Preferences</h2>
      <p className="text-xs text-muted-foreground mb-4">
        In-app and email are live. Slack stays dummy for now (toggle saved, not sent).
      </p>
      <Separator className="bg-border mb-4" />
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="text-foreground text-xs">Alert Type</TableHead>
              <TableHead className="text-foreground text-xs text-center">In-App</TableHead>
              <TableHead className="text-foreground text-xs text-center">Email</TableHead>
              <TableHead className="text-foreground text-xs text-center">Slack (dummy)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prefs.map((pref) => (
              <TableRow key={pref.type} className="border-border">
                <TableCell>
                  <span className="text-xs font-medium text-foreground">{pref.label}</span>
                </TableCell>
                <TableCell className="text-center">
                  <Switch
                    checked={pref.inApp}
                    onCheckedChange={(checked) => {
                      setPrefs((prev) =>
                        prev.map((p) => (p.type === pref.type ? { ...p, inApp: checked } : p)),
                      )
                    }}
                    aria-label={`In-app for ${pref.label}`}
                  />
                </TableCell>
                <TableCell className="text-center">
                  <Switch
                    checked={pref.email}
                    onCheckedChange={(checked) => {
                      setPrefs((prev) =>
                        prev.map((p) => (p.type === pref.type ? { ...p, email: checked } : p)),
                      )
                    }}
                    aria-label={`Email for ${pref.label}`}
                  />
                </TableCell>
                <TableCell className="text-center">
                  <Switch
                    checked={pref.slack}
                    onCheckedChange={(checked) => {
                      setPrefs((prev) =>
                        prev.map((p) => (p.type === pref.type ? { ...p, slack: checked } : p)),
                      )
                    }}
                    aria-label={`Slack for ${pref.label}`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {error && <p className="mt-3 text-xs text-red">{error}</p>}
      {saved && <p className="mt-3 text-xs text-teal">Preferences saved.</p>}
      <div className="mt-4 flex justify-end">
        <Button
          size="sm"
          disabled={saving}
          onClick={() => void handleSave()}
          className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {saving ? "Saving…" : "Save Preferences"}
        </Button>
      </div>
    </Card>
  )
}
