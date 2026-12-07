"use client"

import { useState, useMemo } from "react"
import { AlertTriangle, Octagon, FileWarning, ChevronDown, ChevronUp, Check, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { AlertItem } from "@/lib/types"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { confirmDismissAlert } from "@/lib/api"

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

function getSeverityBadge(alertType: AlertItem["alertType"]) {
  switch (alertType) {
    case "escalation": return { label: "CRITICAL", cls: "bg-red/15 text-red border-red/30" }
    case "data-gap": return { label: "DATA GAP", cls: "bg-blue/15 text-blue border-blue/30" }
    default: return { label: "CONFLICT", cls: "bg-amber/15 text-amber border-amber/30" }
  }
}

function ConfirmPopover({ 
  alert, 
  onConfirm 
}: { 
  alert: AlertItem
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
          className="h-6 text-[10px] px-2 border-amber/50 text-amber hover:bg-amber/10"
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
  alert, 
  onDismiss 
}: { 
  alert: AlertItem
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
          className="h-6 text-[10px] px-2 text-muted-foreground hover:text-foreground"
        >
          Dismiss
          <ChevronDown className="size-3 ml-0.5" />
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

export function ActiveAlerts({
  alerts,
  onChanged,
}: {
  alerts: AlertItem[]
  onChanged?: () => void
}) {
  const [showAll, setShowAll] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [showDismissed, setShowDismissed] = useState(false)

  // Sort by severity: escalation (CRITICAL) first, then conflict, then data-gap
  const sortedAlerts = useMemo(() => {
    const severityOrder = { escalation: 0, conflict: 1, "data-gap": 2 }
    return [...alerts].sort((a, b) => severityOrder[a.alertType] - severityOrder[b.alertType])
  }, [alerts])

  const activeAlerts = sortedAlerts.filter(
    (a) => a.alertStatus === "active" || a.alertStatus === "confirmed",
  )
  const dismissedAlerts = sortedAlerts.filter((a) => a.alertStatus === "dismissed")

  const displayAlerts = showAll ? activeAlerts : activeAlerts.slice(0, 5)

  const handleConfirm = async (alert: AlertItem, note: string) => {
    setBusyId(alert.id)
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
    setBusyId(null)
    if (!result.success) {
      setActionError(result.error || "Failed to confirm alert")
      return
    }
    onChanged?.()
  }

  const handleDismiss = async (alert: AlertItem, reasonCode: string, note?: string) => {
    setBusyId(alert.id)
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
    setBusyId(null)
    if (!result.success) {
      setActionError(result.error || "Failed to dismiss alert")
      return
    }
    onChanged?.()
  }

  return (
    <section aria-label="Active alerts">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">Active Alerts</span>
          <Badge variant="secondary" className="h-5 px-1.5 text-[10px] bg-destructive/15 text-red border-destructive/30">
            {activeAlerts.length}
          </Badge>
        </div>
        <Link href="/alerts" className="text-xs font-medium text-primary hover:underline">
          View All
        </Link>
      </div>

      {actionError && (
        <p className="text-[11px] text-red mb-2">{actionError}</p>
      )}

      <div className="flex flex-col gap-2">
        {displayAlerts.length === 0 && (
          <p className="text-xs text-muted-foreground">No active alerts.</p>
        )}
        {displayAlerts.map((alert) => {
          const isConfirmed = alert.alertStatus === "confirmed"
          const sev = getSeverityBadge(alert.alertType)
          const isBusy = busyId === alert.id
          
          return (
            <div
              key={alert.id}
              role="alert"
              className={cn(
                "relative w-full rounded-lg border px-4 py-3 text-sm transition-all",
                alert.alertType === "escalation"
                  ? "border-red/30 bg-red/5"
                  : alert.alertType === "data-gap"
                    ? "border-blue/30 bg-blue/5"
                    : "border-amber/30 bg-amber/5",
                isConfirmed && "ring-2 ring-amber/50",
                isBusy && "opacity-60 pointer-events-none"
              )}
            >
              <div className="flex items-start gap-3">
                {getSeverityIcon(alert)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-foreground">{alert.athleteName}</span>
                    <Badge variant="outline" className={cn("text-[9px] h-4", sev.cls)}>
                      {sev.label}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground/70">
                      {alert.timestamp}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mt-1">
                    {alert.description}
                  </p>
                  {alert.conflictingData && (
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {alert.conflictingData.sourceA.label}: {alert.conflictingData.sourceA.value} | {alert.conflictingData.sourceB.label}: {alert.conflictingData.sourceB.value}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <ConfirmPopover alert={alert} onConfirm={(note) => handleConfirm(alert, note)} />
                    <DismissPopover alert={alert} onDismiss={(reason, note) => handleDismiss(alert, reason, note)} />
                  </div>
                  {isConfirmed && (
                    <div className="flex items-center gap-1 mt-2 text-amber">
                      <Check className="size-3" />
                      <span className="text-[10px] font-medium">Confirmed — Monitoring</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}

        {activeAlerts.length > 5 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? (
              <>
                <ChevronUp className="size-3 mr-1" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="size-3 mr-1" />
                Show all {activeAlerts.length} alerts
              </>
            )}
          </Button>
        )}

        {dismissedAlerts.length > 0 && (
          <div className="flex items-center gap-2 pt-2 border-t border-border mt-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-[10px] text-muted-foreground hover:text-foreground"
              onClick={() => setShowDismissed(!showDismissed)}
            >
              {showDismissed ? "Hide" : "Show"} {dismissedAlerts.length} dismissed
              {showDismissed ? <ChevronUp className="size-3 ml-1" /> : <ChevronDown className="size-3 ml-1" />}
            </Button>
          </div>
        )}

        {showDismissed && dismissedAlerts.map((alert) => (
          <div
            key={alert.id}
            role="alert"
            className="relative w-full rounded-lg border px-4 py-3 text-sm border-border bg-muted/20 opacity-60"
          >
            <div className="flex items-start gap-3">
              <X className="size-4 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">{alert.athleteName}</span>
                  <Badge variant="outline" className="text-[9px] h-4 border-border text-muted-foreground">
                    Dismissed
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed mt-1 line-through">
                  {alert.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
