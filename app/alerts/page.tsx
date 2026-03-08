"use client"

import { useState, useMemo } from "react"
import { AlertTriangle, Octagon, Bell, CheckCircle2, FileWarning, ExternalLink, FileText, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { alerts as allAlerts } from "@/lib/data"
import type { AlertItem, AlertStatus, AlertType } from "@/lib/types"
import { cn } from "@/lib/utils"
import { generateBrief, checkConflicts } from "@/lib/api"
import Link from "next/link"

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
    case "dismissed": return { label: "Dismissed", cls: "border-border text-muted-foreground bg-muted/30" }
    case "resolved": return { label: "Resolved", cls: "border-teal/40 text-teal bg-teal/10" }
  }
}

export default function AlertsPage() {
  const [alertStates, setAlertStates] = useState<Map<string, AlertStatus>>(() => {
    const map = new Map<string, AlertStatus>()
    allAlerts.forEach((a) => map.set(a.id, a.alertStatus))
    return map
  })
  const [selectedId, setSelectedId] = useState<string | null>(allAlerts.find(a => a.alertStatus === "active")?.id ?? null)
  const [statusFilter, setStatusFilter] = useState<string>("active")
  const [typeFilter, setTypeFilter] = useState<string>("all")

  const getStatus = (id: string): AlertStatus => alertStates.get(id) ?? "active"

  const filtered = useMemo(() => {
    return allAlerts.filter((a) => {
      const s = getStatus(a.id)
      if (statusFilter !== "all" && s !== statusFilter) return false
      if (typeFilter !== "all" && a.alertType !== typeFilter) return false
      return true
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, typeFilter, alertStates])

  const selectedAlert = allAlerts.find((a) => a.id === selectedId) ?? null

  const dismiss = (id: string) => {
    setAlertStates((prev) => { const m = new Map(prev); m.set(id, "dismissed"); return m })
  }

  const activeCount = allAlerts.filter((a) => getStatus(a.id) === "active").length
  const escalationCount = allAlerts.filter((a) => getStatus(a.id) === "active" && a.alertType === "escalation").length
  const conflictCount = allAlerts.filter((a) => getStatus(a.id) === "active" && a.alertType === "conflict").length
  const dataGapCount = allAlerts.filter((a) => getStatus(a.id) === "active" && a.alertType === "data-gap").length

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
            {filtered.map((alert) => {
              const currentStatus = getStatus(alert.id)
              const isSelected = selectedId === alert.id
              const isActive = currentStatus === "active"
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
                    !isActive && "opacity-60"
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
                      <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                        {alert.description}
                      </p>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="text-[10px] text-muted-foreground/70">{alert.timestamp}</span>
                        {isActive && (
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm" variant="ghost"
                              className="h-5 text-[10px] px-1.5 text-muted-foreground hover:text-foreground"
                              onClick={(e) => { e.stopPropagation(); dismiss(alert.id) }}
                            >
                              Dismiss
                            </Button>
                          </div>
                        )}
                      </div>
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
            <AlertDetailPanel alert={selectedAlert} status={getStatus(selectedAlert.id)} onDismiss={() => dismiss(selectedAlert.id)} />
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

function AlertDetailPanel({ alert, status, onDismiss }: { alert: AlertItem; status: AlertStatus; onDismiss: () => void }) {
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
          <span className="text-[11px] text-muted-foreground">{alert.timestamp}</span>
        </div>
        {status === "active" && (
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground" onClick={onDismiss}>
            <X className="size-3" /> Dismiss
          </Button>
        )}
      </div>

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
          <Button 
            variant="outline" 
            size="sm" 
            className="h-8 text-xs gap-1.5 border-border text-foreground bg-transparent hover:bg-muted"
            onClick={async () => {
              await generateBrief({
                athleteId: alert.athleteId,
                athleteName: alert.athleteName,
                position: "",
                requestedBy: "Dr. Sarah Chen",
                timestamp: new Date().toISOString(),
              })
              window.location.href = "/briefs"
            }}
          >
            <FileText className="size-3" aria-hidden="true" /> Generate Brief
          </Button>
        </div>
      </div>
    </div>
  )
}
