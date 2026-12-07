"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  listEscalationRules,
  updateEscalationRules,
  type EscalationRuleDto,
} from "@/lib/api"

export function EscalationRulesPanel() {
  const [rules, setRules] = useState<EscalationRuleDto[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      const result = await listEscalationRules()
      if (!result.success || !result.data) {
        setError(result.error || "Unable to load escalation rules")
        setLoading(false)
        return
      }
      setRules(result.data)
      setLoading(false)
    })()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSaved(false)
    const result = await updateEscalationRules(
      rules.map((r) => ({
        id: r.id,
        deadlineHours: r.deadlineHours,
        autoEscalate: r.autoEscalate,
      })),
    )
    setSaving(false)
    if (!result.success || !result.data) {
      setError(result.error || "Failed to save rules")
      return
    }
    setRules(result.data)
    setSaved(true)
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading escalation rules…</p>
  }

  return (
    <Card className="p-6 bg-card text-card-foreground border-border">
      <h2 className="text-sm font-semibold text-foreground mb-1">Escalation Rules</h2>
      <p className="text-xs text-muted-foreground mb-4">
        Predefined pathways: if the owner role misses the deadline, the case escalates to the recipient role.
      </p>
      <Separator className="bg-border mb-4" />
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="text-foreground text-xs">Owner Role</TableHead>
              <TableHead className="text-foreground text-xs text-center">Deadline (hours)</TableHead>
              <TableHead className="text-foreground text-xs">Escalation Recipient</TableHead>
              <TableHead className="text-foreground text-xs text-center">Auto-Escalate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rules.map((rule) => (
              <TableRow key={rule.id} className="border-border">
                <TableCell>
                  <span className="text-xs font-medium text-foreground">{rule.role}</span>
                </TableCell>
                <TableCell className="text-center">
                  <Input
                    type="number"
                    min={1}
                    max={168}
                    value={rule.deadlineHours}
                    onChange={(e) => {
                      const value = Number(e.target.value) || 1
                      setRules((prev) =>
                        prev.map((r) =>
                          r.id === rule.id ? { ...r, deadlineHours: value } : r,
                        ),
                      )
                    }}
                    className="h-7 w-16 text-xs text-center bg-secondary text-secondary-foreground border-border mx-auto"
                  />
                </TableCell>
                <TableCell>
                  <span className="text-xs text-muted-foreground">{rule.escalationRecipient}</span>
                </TableCell>
                <TableCell className="text-center">
                  <Switch
                    checked={rule.autoEscalate}
                    onCheckedChange={(checked) => {
                      setRules((prev) =>
                        prev.map((r) =>
                          r.id === rule.id ? { ...r, autoEscalate: checked } : r,
                        ),
                      )
                    }}
                    aria-label={`Auto-escalate for ${rule.role}`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {error && <p className="mt-3 text-xs text-red">{error}</p>}
      {saved && <p className="mt-3 text-xs text-teal">Rules saved.</p>}
      <div className="mt-4 flex justify-end">
        <Button
          size="sm"
          disabled={saving}
          onClick={() => void handleSave()}
          className="h-8 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {saving ? "Saving…" : "Save Rules"}
        </Button>
      </div>
    </Card>
  )
}
