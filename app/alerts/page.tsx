"use client"

import { useState } from "react"
import { AlertTriangle, Octagon, Bell, CheckCircle2 } from "lucide-react"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { alerts } from "@/lib/data"
import type { AlertItem } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function AlertsPage() {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())

  const activeAlerts = alerts.filter((a) => !dismissed.has(a.id))
  const dismissedAlerts = alerts.filter((a) => dismissed.has(a.id))
  const conflicts = activeAlerts.filter((a) => a.severity === "conflict")
  const escalations = activeAlerts.filter((a) => a.severity === "escalation")

  const dismiss = (id: string) => {
    setDismissed((prev) => new Set(prev).add(id))
  }

  function AlertCard({ alert }: { alert: AlertItem }) {
    const isEscalation = alert.severity === "escalation"
    return (
      <Alert
        className={cn(
          "border",
          isEscalation
            ? "border-red/30 bg-red/5"
            : "border-amber/30 bg-amber/5"
        )}
      >
        {isEscalation ? (
          <Octagon className="size-4 text-red" aria-label="Escalation" />
        ) : (
          <AlertTriangle className="size-4 text-amber" aria-label="Conflict" />
        )}
        <AlertTitle className="flex items-center gap-2 text-foreground">
          <span className="font-semibold">{alert.athleteName}</span>
          <Badge
            variant="outline"
            className={cn(
              "text-[9px] h-4",
              isEscalation ? "border-red/40 text-red" : "border-amber/40 text-amber"
            )}
          >
            {isEscalation ? "Escalation" : "Conflict"}
          </Badge>
          <span className="ml-auto text-[10px] text-muted-foreground font-normal">
            {alert.timestamp}
          </span>
        </AlertTitle>
        <AlertDescription className="text-xs text-muted-foreground leading-relaxed">
          {alert.description}
        </AlertDescription>
        <div className="col-start-2 mt-2 flex gap-2">
          <Button
            size="sm"
            variant={isEscalation ? "destructive" : "secondary"}
            className="h-6 text-xs px-2.5"
          >
            Investigate
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-6 text-xs px-2.5 text-muted-foreground"
            onClick={() => dismiss(alert.id)}
          >
            Dismiss
          </Button>
        </div>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="size-4 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-lg font-semibold text-foreground">Alerts</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="h-5 text-[10px] bg-red/15 text-red border-red/30">
            {escalations.length} escalations
          </Badge>
          <Badge variant="secondary" className="h-5 text-[10px] bg-amber/15 text-amber border-amber/30">
            {conflicts.length} conflicts
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="flex flex-col items-center gap-1 p-4 bg-card text-card-foreground border-border">
          <span className="text-2xl font-bold text-foreground tabular-nums">{activeAlerts.length}</span>
          <span className="text-xs text-muted-foreground">Active Alerts</span>
        </Card>
        <Card className="flex flex-col items-center gap-1 p-4 bg-card text-card-foreground border-border">
          <span className="text-2xl font-bold text-red tabular-nums">{escalations.length}</span>
          <span className="text-xs text-muted-foreground">Escalations</span>
        </Card>
        <Card className="flex flex-col items-center gap-1 p-4 bg-card text-card-foreground border-border">
          <span className="text-2xl font-bold text-amber tabular-nums">{conflicts.length}</span>
          <span className="text-xs text-muted-foreground">Conflicts</span>
        </Card>
      </div>

      <Tabs defaultValue="all">
        <TabsList className="bg-muted border-border">
          <TabsTrigger value="all" className="text-xs data-[state=active]:bg-background data-[state=active]:text-foreground">
            All ({activeAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="escalation" className="text-xs data-[state=active]:bg-background data-[state=active]:text-foreground">
            Escalations ({escalations.length})
          </TabsTrigger>
          <TabsTrigger value="conflict" className="text-xs data-[state=active]:bg-background data-[state=active]:text-foreground">
            Conflicts ({conflicts.length})
          </TabsTrigger>
          <TabsTrigger value="dismissed" className="text-xs data-[state=active]:bg-background data-[state=active]:text-foreground">
            Dismissed ({dismissedAlerts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-3 flex flex-col gap-2">
          {activeAlerts.length === 0 && (
            <Card className="flex flex-col items-center gap-2 p-8 bg-card text-card-foreground border-border">
              <CheckCircle2 className="size-8 text-teal" />
              <span className="text-sm text-muted-foreground">No active alerts</span>
            </Card>
          )}
          {activeAlerts.map((a) => <AlertCard key={a.id} alert={a} />)}
        </TabsContent>

        <TabsContent value="escalation" className="mt-3 flex flex-col gap-2">
          {escalations.length === 0 && (
            <Card className="flex flex-col items-center gap-2 p-8 bg-card text-card-foreground border-border">
              <CheckCircle2 className="size-8 text-teal" />
              <span className="text-sm text-muted-foreground">No escalations</span>
            </Card>
          )}
          {escalations.map((a) => <AlertCard key={a.id} alert={a} />)}
        </TabsContent>

        <TabsContent value="conflict" className="mt-3 flex flex-col gap-2">
          {conflicts.length === 0 && (
            <Card className="flex flex-col items-center gap-2 p-8 bg-card text-card-foreground border-border">
              <CheckCircle2 className="size-8 text-teal" />
              <span className="text-sm text-muted-foreground">No conflicts</span>
            </Card>
          )}
          {conflicts.map((a) => <AlertCard key={a.id} alert={a} />)}
        </TabsContent>

        <TabsContent value="dismissed" className="mt-3 flex flex-col gap-2">
          {dismissedAlerts.length === 0 && (
            <Card className="flex flex-col items-center gap-2 p-8 bg-card text-card-foreground border-border">
              <span className="text-sm text-muted-foreground">No dismissed alerts</span>
            </Card>
          )}
          {dismissedAlerts.map((a) => (
            <Alert key={a.id} className="border border-border bg-muted/30 opacity-60">
              {a.severity === "escalation" ? (
                <Octagon className="size-4 text-muted-foreground" />
              ) : (
                <AlertTriangle className="size-4 text-muted-foreground" />
              )}
              <AlertTitle className="text-muted-foreground">
                {a.athleteName}
                <span className="ml-2 text-[10px] font-normal">{a.timestamp}</span>
              </AlertTitle>
              <AlertDescription className="text-xs text-muted-foreground/70">
                {a.description}
              </AlertDescription>
            </Alert>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
