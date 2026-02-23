"use client"

import { useState } from "react"
import { FileText, TrendingUp, TrendingDown, Minus, AlertTriangle, Clock } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { decisionBriefs } from "@/lib/data"
import type { DecisionBrief } from "@/lib/types"
import { cn } from "@/lib/utils"

const statusStyles: Record<DecisionBrief["status"], { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-blue/15 text-blue border-blue/30" },
  reviewed: { label: "Reviewed", className: "bg-amber/15 text-amber border-amber/30" },
  approved: { label: "Approved", className: "bg-teal/15 text-teal border-teal/30" },
  rejected: { label: "Rejected", className: "bg-red/15 text-red border-red/30" },
}

function getOutcomeColor(outcome: string) {
  if (outcome.startsWith("Cleared")) return "text-teal"
  if (outcome.startsWith("Restricted")) return "text-amber"
  return "text-red"
}

const trendIcon = {
  up: <TrendingUp className="size-3" aria-label="Trending up" />,
  down: <TrendingDown className="size-3" aria-label="Trending down" />,
  stable: <Minus className="size-3" aria-label="Stable" />,
}

export default function BriefsPage() {
  const [selectedBrief, setSelectedBrief] = useState<DecisionBrief | null>(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">Decision Briefs</h1>
        <Badge variant="secondary" className="h-5 text-[10px] bg-muted text-muted-foreground border-0">
          {decisionBriefs.length} briefs
        </Badge>
      </div>

      <div className="grid gap-3">
        {decisionBriefs.map((brief) => {
          const ss = statusStyles[brief.status]
          return (
            <Card
              key={brief.id}
              className="flex flex-col gap-3 p-4 bg-card text-card-foreground border-border cursor-pointer hover:border-primary/30 transition-colors"
              onClick={() => setSelectedBrief(brief)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  setSelectedBrief(brief)
                }
              }}
              role="button"
              aria-label={`Decision brief for ${brief.athleteName}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex size-8 items-center justify-center rounded-md bg-muted">
                    <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{brief.athleteName}</span>
                      <Badge variant="secondary" className="h-4 px-1 text-[9px] bg-muted text-muted-foreground border-0">
                        {brief.position}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(brief.generatedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={cn("text-[10px] h-5", ss.className)}>
                    {ss.label}
                  </Badge>
                  <div className="flex items-center gap-1">
                    {brief.confidence < 50 && <AlertTriangle className="size-3 text-red" aria-hidden="true" />}
                    <span className={cn("text-xs font-semibold tabular-nums", {
                      "text-muted-foreground": brief.confidence > 80,
                      "text-amber": brief.confidence >= 50 && brief.confidence <= 80,
                      "text-red": brief.confidence < 50,
                    })}>
                      {brief.confidence}%
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <span className={cn("text-xs font-medium", getOutcomeColor(brief.recommendation))}>
                  Recommendation: {brief.recommendation}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                {brief.summary}
              </p>
            </Card>
          )
        })}
      </div>

      <Sheet open={!!selectedBrief} onOpenChange={(o) => !o && setSelectedBrief(null)}>
        {selectedBrief && (
          <SheetContent className="w-full sm:max-w-lg bg-card text-card-foreground border-border overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="text-foreground">
                Decision Brief: {selectedBrief.athleteName}
              </SheetTitle>
              <SheetDescription className="flex items-center gap-2">
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px] bg-muted text-muted-foreground border-0">
                  {selectedBrief.position}
                </Badge>
                <Badge variant="outline" className={cn("text-[10px] h-5", statusStyles[selectedBrief.status].className)}>
                  {statusStyles[selectedBrief.status].label}
                </Badge>
              </SheetDescription>
            </SheetHeader>

            <div className="px-4 pb-6 flex flex-col gap-4">
              <div className="rounded-lg border border-border bg-background p-4">
                <h3 className="text-xs font-semibold text-foreground mb-1 uppercase tracking-wider">
                  Recommendation
                </h3>
                <span className={cn("text-sm font-semibold", getOutcomeColor(selectedBrief.recommendation))}>
                  {selectedBrief.recommendation}
                </span>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  {selectedBrief.summary}
                </p>
              </div>

              <div className="rounded-lg border border-border bg-background p-4">
                <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wider">
                  Supporting Data
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {selectedBrief.supportingData.map((dp) => (
                    <div key={dp.label} className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground">{dp.label}</span>
                        <span className="text-xs font-semibold text-foreground">{dp.value}</span>
                      </div>
                      <span className={cn("", {
                        "text-teal": dp.trend === "up",
                        "text-red": dp.trend === "down",
                        "text-muted-foreground": dp.trend === "stable",
                      })}>
                        {trendIcon[dp.trend]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-red/30 bg-red/5 p-4">
                <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="size-3 text-red" aria-hidden="true" />
                  Risk Factors
                </h3>
                <ul className="flex flex-col gap-1.5">
                  {selectedBrief.riskFactors.map((rf, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="mt-1.5 size-1 rounded-full bg-red shrink-0" aria-hidden="true" />
                      {rf}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1 bg-teal text-background hover:bg-teal/90 text-xs h-8">
                  Approve
                </Button>
                <Button variant="outline" className="flex-1 border-border text-foreground text-xs h-8">
                  Request Changes
                </Button>
                <Button variant="destructive" className="flex-1 text-xs h-8">
                  Reject
                </Button>
              </div>
            </div>
          </SheetContent>
        )}
      </Sheet>
    </div>
  )
}
