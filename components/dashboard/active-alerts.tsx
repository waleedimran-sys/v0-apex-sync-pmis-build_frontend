"use client"

import { useState } from "react"
import { AlertTriangle, Octagon, ChevronDown, ChevronUp } from "lucide-react"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { AlertItem } from "@/lib/types"
import Link from "next/link"
import { cn } from "@/lib/utils"

export function ActiveAlerts({ alerts }: { alerts: AlertItem[] }) {
  const [collapsed, setCollapsed] = useState(false)
  const displayAlerts = alerts.slice(0, 3)

  return (
    <section aria-label="Active alerts">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-2 text-sm font-semibold text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none rounded-sm px-1 -ml-1"
          aria-expanded={!collapsed}
        >
          Active Alerts
          <Badge variant="secondary" className="h-5 px-1.5 text-[10px] bg-destructive/15 text-red border-destructive/30">
            {alerts.length}
          </Badge>
          {collapsed ? (
            <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
          ) : (
            <ChevronUp className="size-3.5 text-muted-foreground" aria-hidden="true" />
          )}
        </button>
        <Link href="/alerts" className="text-xs font-medium text-primary hover:underline">
          View All
        </Link>
      </div>
      {!collapsed && (
        <div className="mt-3 flex flex-col gap-2">
          {displayAlerts.map((alert) => (
            <Alert
              key={alert.id}
              className={cn(
                "border",
                alert.severity === "escalation"
                  ? "border-red/30 bg-red/5"
                  : "border-amber/30 bg-amber/5"
              )}
            >
              {alert.severity === "escalation" ? (
                <Octagon className="size-4 text-red" aria-label="Escalation required" />
              ) : (
                <AlertTriangle className="size-4 text-amber" aria-label="Conflict detected" />
              )}
              <AlertTitle className="flex items-center gap-2 text-foreground">
                <span className="font-semibold">{alert.athleteName}</span>
                <span className="text-[10px] text-muted-foreground font-normal">
                  {alert.timestamp}
                </span>
              </AlertTitle>
              <AlertDescription className="text-muted-foreground text-xs leading-relaxed">
                {alert.description}
              </AlertDescription>
              <div className="col-start-2 mt-1">
                <Link href={`/alerts`}>
                  <Button
                    size="sm"
                    variant={alert.severity === "escalation" ? "destructive" : "secondary"}
                    className="h-6 text-xs px-2"
                  >
                    Review
                  </Button>
                </Link>
              </div>
            </Alert>
          ))}
        </div>
      )}
    </section>
  )
}
