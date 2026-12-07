"use client"

import { useEffect, useState, useMemo } from "react"
import { AlertTriangle, Octagon, Bell, CheckCircle2, FileWarning, ExternalLink, X, ChevronDown, Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { AlertItem, AlertStatus, AlertType } from "@/lib/types"
import { cn } from "@/lib/utils"
import { confirmDismissAlert, listAlerts } from "@/lib/api"
import Link from "next/link"

const dismissReasons = [
  { value: "ALREADY_ADDRESSED", label: "Already reviewed and addressed" },
  { value: "OUTDATED_DATA", label: "Source data is outdated" },
  { value: "CLINICAL_CONTEXT", label: "Clinical context explains the apparent conflict" },
  { value: "FALSE_POSITIVE", label: "Rule fired incorrectly (false positive)" },
  { value: "OTHER", label: "Other — specify below" },
] as const

function getSeverityIcon(alert: AlertItem) {
  if (alert.alertType === "escalation") return <Octagon className="size-4 text-red shrink-0" aria-label="Escalation" />
  if (alert.alertType === "data-gap") return <FileWarning className="size-4 text-blue shrink-0" aria-label="Data Gap" />
  return <AlertTriangle className="size-4 text-amber shrink-0" aria-label="Conflict" />
}

function getSeverityLabel(type: AlertType) {
  switch (type) {
    case "escalation": return { label: "Escalation", cls: "border-red/40 text-red bg-red/10" }
    case "data-gap": return { label: "Data Gap", cls: "border-blue/40 text-blue bg-blue/10" }
    default: return { label: "Conflict", cls: "border-amber/40 text-amber bg-amber/10" }
  }
}

function getStatusLabel(status: AlertStatus) {
  switch (status) {
    case "active": return { label: "Active", cls: "border-amber/40 text-amber bg-amber/10" }
    case "confirmed": return { label: "Confirmed", cls: "border-amber/40 text-amber bg-amber/10" }
    case "dismissed": return { label: "Dismissed", cls: "border-border text-muted-foreground bg-muted/30" }
    case "resolved": return { label: "Resolved", cls: "border-teal/40 text-teal bg-teal/10" }
  }
}

function ConfirmPopover({ 
  onConfirm 
}: { 
  onConfirm: (note: string) => void 
}) {
  const [note, setNote] = useState("")
  const [open, setOpen] = useState(false)

  const handleConfirm = () => {
    onConfirm(note)
    setNote("")
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs px-2.5 border-amber/50 text-amber hover:bg-amber/10"
        >
          Confirm
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 bg-popover text-popover-foreground border-border" align="end">
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-xs font-medium text-foreground">Mark this conflict as real and unresolved?</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">This will keep the alert active for monitoring.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="confirm-note" className="text-[10px] text-muted-foreground">
              Note <span className="text-red">*</span>
            </Label>
            <Textarea
              id="confirm-note"
              placeholder="Add context about this conflict..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-[60px] text-xs bg-background border-border"
            />
          </div>
          <Button
            size="sm"
            className="h-7 text-xs bg-amber text-amber-foreground hover:bg-amber/90"
            disabled={!note.trim()}
            onClick={handleConfirm}
          >
            Submit
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function DismissPopover({ 
  onDismiss 
}: { 
  onDismiss: (reasonCode: string, note?: string) => void 
}) {
  const [reason, setReason] = useState("")
  const [note, setNote] = useState("")
  const [open, setOpen] = useState(false)

  const handleDismiss = () => {
    onDismiss(reason, reason === "OTHER" ? note : undefined)
    setReason("")
    setNote("")
    setOpen(false)
  }

  const isValid = reason !== "" && (reason !== "OTHER" || note.trim() !== "")

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 text-xs px-2.5 text-muted-foreground hover:text-foreground"
        >
          Dismiss
          <ChevronDown className="size-3 ml-1" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 bg-popover text-popover-foreground border-border" align="end">
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-foreground">Why are you dismissing this alert?</p>
          <RadioGroup value={reason} onValueChange={setReason}>
            <div className="flex flex-col gap-1.5">
              {dismissReasons.map((r) => (
                <label
                  key={r.value}
                  className={cn(
                    "flex items-center gap-2 rounded-md border p-2 cursor-pointer transition-colors",
                    reason === r.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/30"
                  )}
                >
                  <RadioGroupItem value={r.value} id={r.value} className="shrink-0" />
                  <span className="text-[11px] text-foreground">{r.label}</span>
                </label>
              ))}
            </div>
          </RadioGroup>
          {reason === "OTHER" && (
            <Textarea
              placeholder="Please specify..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-[50px] text-xs bg-background border-border"
            />
          )}
          <Button
            size="sm"
            className="h-7 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={!isValid}
            onClick={handleDismiss}
          >
            Submit Dismissal
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>("active")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [actionError, setActionError] = useState<string | null>(null)

  async function loadAlerts() {
    setLoading(true)
    setError(null)
    const result = await listAlerts("all")
    if (!result.success || !result.data) {
      setError(result.error || "Unable to load alerts")
      setLoading(false)
      return
    }
    setAlerts(result.data)
    setSelectedId((prev) => {
      if (prev && result.data!.some((a) => a.id === prev)) return prev
      return (
        result.data!.find((a) => a.alertStatus === "active" || a.alertStatus === "confirmed")?.id ??
        result.data![0]?.id ??
        null
      )
    })
    setLoading(false)
  }

  useEffect(() => {
    void loadAlerts()
  }, [])

  const getStatus = (alert: AlertItem): AlertStatus => alert.alertStatus

  const sortedAlerts = useMemo(() => {
    const severityOrder = { escalation: 0, conflict: 1, "data-gap": 2 }
    return [...alerts].sort((a, b) => {
      const statusA = getStatus(a)
      const statusB = getStatus(b)
      const aActive = statusA === "active" || statusA === "confirmed"
      const bActive = statusB === "active" || statusB === "confirmed"
      if (aActive && !bActive) return -1
      if (!aActive && bActive) return 1
      return severityOrder[a.alertType] - severityOrder[b.alertType]
    })
  }, [alerts])

  const filtered = useMemo(() => {
    return sortedAlerts.filter((a) => {
      const s = getStatus(a)
      if (statusFilter === "active") {
        if (s !== "active" && s !== "confirmed") return false
      } else if (statusFilter !== "all" && s !== statusFilter) {
        return false
      }
      if (typeFilter !== "all" && a.alertType !== typeFilter) return false
      return true
    })
  }, [statusFilter, typeFilter, sortedAlerts])

  const selectedAlert = alerts.find((a) => a.id === selectedId) ?? null

  const handleConfirm = async (alert: AlertItem, note: string) => {
    setActionError(null)
    const result = await confirmDismissAlert({
      alertId: alert.id,
      athleteId: alert.athleteId,
      action: "confirm",
      reasonCode: "CONFLICT_REAL",
      note,
      performedBy: "current-user",
      timestamp: new Date().toISOString(),
    })
    if (!result.success) {
      setActionError(result.error || "Failed to confirm alert")
      return
    }
    await loadAlerts()
  }

  const handleDismiss = async (alert: AlertItem, reasonCode: string, note?: string) => {
    setActionError(null)
    const result = await confirmDismissAlert({
      alertId: alert.id,
      athleteId: alert.athleteId,
      action: "dismiss",
      reasonCode,
      note,
      performedBy: "current-user",
      timestamp: new Date().toISOString(),
    })
    if (!result.success) {
      setActionError(result.error || "Failed to dismiss alert")
      return
    }
    await loadAlerts()
  }

  const activeAlerts = alerts.filter((a) => a.alertStatus === "active" || a.alertStatus === "confirmed")
  const activeCount = activeAlerts.length
  const escalationCount = activeAlerts.filter((a) => a.alertType === "escalation").length
  const conflictCount = activeAlerts.filter((a) => a.alertType === "conflict").length
  const dataGapCount = activeAlerts.filter((a) => a.alertType === "data-gap").length

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading alerts…</p>
  }

  if (error) {
    return <p className="text-sm text-red">{error}</p>
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="size-4 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-lg font-semibold text-foreground">Alerts</h1>
        </div>
        <div className="flex items-center gap-2">
          {escalationCount > 0 && (
            <Badge variant="secondary" className="h-5 text-[10px] bg-red/15 text-red border-red/30">
              {escalationCount} escalation{escalationCount !== 1 ? "s" : ""}
            </Badge>
          )}
          {conflictCount > 0 && (
            <Badge variant="secondary" className="h-5 text-[10px] bg-amber/15 text-amber border-amber/30">
              {conflictCount} conflict{conflictCount !== 1 ? "s" : ""}
            </Badge>
          )}
          {dataGapCount > 0 && (
            <Badge variant="secondary" className="h-5 text-[10px] bg-blue/15 text-blue border-blue/30">
              {dataGapCount} data gap{dataGapCount !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-[1fr_1.2fr] gap-4 min-h-[calc(100vh-10rem)]">
        {/* LEFT COLUMN — Alert List */}
        <div className="flex flex-col gap-3">
          {/* Filters */}
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-7 text-xs bg-secondary text-secondary-foreground border-border flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
                <SelectItem value="active">Active ({activeCount})</SelectItem>
                <SelectItem value="dismissed">Dismissed</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-7 text-xs bg-secondary text-secondary-foreground border-border flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="conflict">Conflict</SelectItem>
                <SelectItem value="escalation">Escalation</SelectItem>
                <SelectItem value="data-gap">Data Gap</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Alert cards */}
          <div className="flex flex-col gap-2 overflow-y-auto pr-1">
            {filtered.length === 0 && (
              <Card className="flex flex-col items-center gap-2 p-8 bg-card text-card-foreground border-border">
                <CheckCircle2 className="size-8 text-teal" />
                <span className="text-sm text-muted-foreground">No alerts match the current filters</span>
              </Card>
            )}
            {actionError && (
              <p className="text-[11px] text-red">{actionError}</p>
            )}
            {filtered.map((alert) => {
              const currentStatus = getStatus(alert)
              const isSelected = selectedId === alert.id
              const isActive = currentStatus === "active" || currentStatus === "confirmed"
              const isConfirmed = currentStatus === "confirmed"
              const sev = getSeverityLabel(alert.alertType)
              const stat = getStatusLabel(currentStatus)

              return (
                <Card
                  key={alert.id}
                  className={cn(
                    "flex flex-col gap-2 p-3 cursor-pointer border transition-colors",
                    isSelected
                      ? "border-primary/40 bg-primary/5"
                      : "border-border bg-card hover:bg-muted/30",
                    !isActive && "opacity-60",
                    isConfirmed && "ring-2 ring-amber/50"
                  )}
                  onClick={() => setSelectedId(alert.id)}
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedId(alert.id) } }}
                  role="button"
                  aria-label={`Alert for ${alert.athleteName}`}
                  aria-selected={isSelected}
                >
                  <div className="flex items-start gap-2">
                    {getSeverityIcon(alert)}
                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-foreground">{alert.athleteName}</span>
                        <Badge variant="outline" className={cn("text-[9px] h-4", sev.cls)}>{sev.label}</Badge>
                        {currentStatus !== "active" && (
                          <Badge variant="outline" className={cn("text-[9px] h-4", stat.cls)}>{stat.label}</Badge>
                        )}
                      </div>
                      <span className="text-[10px] text-muted-foreground/70 font-mono">ALERT_{alert.id.slice(-8).toUpperCase()}</span>
                      <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                        {alert.description}
                      </p>
                      {alert.conflictingData && (
                        <p className="text-[10px] text-muted-foreground">
                          {alert.conflictingData.sourceA.value} | {alert.conflictingData.sourceB.value}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="text-[10px] text-muted-foreground/70">{alert.timestamp}</span>
                        {isActive && (
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <ConfirmPopover onConfirm={(note) => handleConfirm(alert, note)} />
                            <DismissPopover onDismiss={(reason, note) => handleDismiss(alert, reason, note)} />
                          </div>
                        )}
                      </div>
                      {isConfirmed && (
                        <div className="flex items-center gap-1 mt-1 text-amber">
                          <Check className="size-3" />
                          <span className="text-[10px] font-medium">Confirmed — Monitoring</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* RIGHT COLUMN — Alert Detail */}
        <Card className="flex flex-col border-border bg-card overflow-y-auto p-0">
          {selectedAlert ? (
            <AlertDetailPanel 
              alert={selectedAlert} 
              status={getStatus(selectedAlert)} 
              isConfirmed={getStatus(selectedAlert) === "confirmed"}
              onConfirm={(note) => handleConfirm(selectedAlert, note)}
              onDismiss={(reason, note) => handleDismiss(selectedAlert, reason, note)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
              <Bell className="size-10 opacity-30" />
              <span className="text-sm">Select an alert to view details</span>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

function AlertDetailPanel({ 
  alert, 
  status, 
  isConfirmed,
  onConfirm,
  onDismiss 
}: { 
  alert: AlertItem
  status: AlertStatus
  isConfirmed: boolean
  onConfirm: (note: string) => void
  onDismiss: (reasonCode: string, note?: string) => void
}) {
  const sev = getSeverityLabel(alert.alertType)

  return (
    <div className="flex flex-col gap-0">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
        {getSeverityIcon(alert)}
        <div className="flex flex-col gap-0.5 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">{alert.athleteName}</span>
            <Badge variant="outline" className={cn("text-[10px] h-5", sev.cls)}>{sev.label}</Badge>
            {status !== "active" && (
              <Badge variant="outline" className={cn("text-[10px] h-5", getStatusLabel(status).cls)}>{getStatusLabel(status).label}</Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground font-mono">RULE_{alert.id.toUpperCase()}</span>
            <span className="text-[10px] text-muted-foreground">{alert.timestamp}</span>
          </div>
        </div>
        {(status === "active" || status === "confirmed") && (
          <div className="flex items-center gap-2">
            <ConfirmPopover onConfirm={onConfirm} />
            <DismissPopover onDismiss={onDismiss} />
          </div>
        )}
      </div>

      {isConfirmed && (
        <div className="flex items-center gap-2 px-5 py-2 bg-amber/10 border-b border-amber/30">
          <Check className="size-4 text-amber" />
          <span className="text-xs font-medium text-amber">Confirmed — Monitoring</span>
        </div>
      )}

      <div className="flex flex-col gap-5 px-5 py-4">
        {/* Full Context */}
        <section>
          <h3 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-2">Full Context</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">{alert.fullContext}</p>
        </section>

        <Separator className="bg-border" />

        {/* Conflicting Data */}
        {alert.conflictingData && (
          <>
            <section>
              <h3 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-3">Conflicting Data Points</h3>
              <div className="grid grid-cols-2 gap-3">
                <Card className="p-3 bg-muted/20 border-border">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Source A</span>
                  <p className="text-xs font-semibold text-foreground mt-1">{alert.conflictingData.sourceA.label}</p>
                  <p className="text-xs text-amber mt-0.5">{alert.conflictingData.sourceA.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{alert.conflictingData.sourceA.source}</p>
                </Card>
                <Card className="p-3 bg-muted/20 border-border">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Source B</span>
                  <p className="text-xs font-semibold text-foreground mt-1">{alert.conflictingData.sourceB.label}</p>
                  <p className="text-xs text-red mt-0.5">{alert.conflictingData.sourceB.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{alert.conflictingData.sourceB.source}</p>
                </Card>
              </div>
            </section>
            <Separator className="bg-border" />
          </>
        )}

        {/* Suggested Actions */}
        <section>
          <h3 className="text-[10px] font-semibold text-foreground uppercase tracking-wider mb-2">Suggested Actions</h3>
          <div className="flex flex-col gap-1.5">
            {alert.suggestedActions.map((action, i) => (
              <div key={i} className="flex items-center gap-2 rounded-md bg-muted/20 px-3 py-2">
                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary text-[10px] font-semibold">
                  {i + 1}
                </div>
                <span className="text-xs text-foreground">{action}</span>
              </div>
            ))}
          </div>
        </section>

        <Separator className="bg-border" />

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="h-8 text-xs gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href={`/athletes`}>
              <ExternalLink className="size-3" aria-hidden="true" /> Go to Athlete
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
