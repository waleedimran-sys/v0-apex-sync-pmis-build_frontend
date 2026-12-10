"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Mail } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getAppConfig, type AppConfigGroup } from "@/lib/api"
import { ConfigFieldsForm } from "@/components/settings/config-fields-form"

export function SmtpConfigPanel() {
  const [groups, setGroups] = useState<AppConfigGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [subTab, setSubTab] = useState("smtp")

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const result = await getAppConfig(["email", "otp"])
    if (!result.success || !result.data) {
      setError(result.error || "Unable to load SMTP config")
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

  const emailGroups = useMemo(() => groups.filter((g) => g.id === "email"), [groups])
  const otpGroups = useMemo(() => groups.filter((g) => g.id === "otp"), [groups])

  if (loading) {
    return <p className="text-xs text-muted-foreground">Loading SMTP config…</p>
  }

  return (
    <Card className="p-6 bg-card text-card-foreground border-border">
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <h2 className="text-sm font-semibold text-foreground">SMTP Config</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Manage outbound email and OTP settings in the database (no longer stored in{" "}
            <code>.env</code>).
          </p>
        </div>
        <Mail className="size-4 text-muted-foreground shrink-0 mt-0.5" />
      </div>

      <Separator className="bg-border my-4" />

      {error && <p className="mb-3 text-xs text-red">{error}</p>}

      <Tabs value={subTab} onValueChange={setSubTab}>
        <TabsList className="bg-muted border-border h-8">
          <TabsTrigger value="smtp" className="text-xs h-7">
            SMTP Settings
          </TabsTrigger>
          <TabsTrigger value="otp" className="text-xs h-7">
            OTP Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="smtp" className="mt-4">
          {emailGroups.length ? (
            <ConfigFieldsForm
              key={emailGroups.map((g) => g.fields.map((f) => f.value).join()).join()}
              groups={emailGroups}
              onSaved={(next) =>
                setGroups((prev) => [
                  ...next.filter((g) => g.id === "email"),
                  ...prev.filter((g) => g.id !== "email"),
                ])
              }
            />
          ) : (
            <p className="text-xs text-muted-foreground">No SMTP fields available.</p>
          )}
        </TabsContent>

        <TabsContent value="otp" className="mt-4">
          {otpGroups.length ? (
            <ConfigFieldsForm
              key={otpGroups.map((g) => g.fields.map((f) => f.value).join()).join()}
              groups={otpGroups}
              onSaved={(next) =>
                setGroups((prev) => [
                  ...prev.filter((g) => g.id !== "otp"),
                  ...next.filter((g) => g.id === "otp"),
                ])
              }
            />
          ) : (
            <p className="text-xs text-muted-foreground">No OTP fields available.</p>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  )
}
