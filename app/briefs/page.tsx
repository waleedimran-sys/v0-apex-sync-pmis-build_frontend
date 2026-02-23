"use client"

import { useState } from "react"
import { FileText, TrendingUp, TrendingDown, Minus, AlertTriangle, Clock, Bot } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { decisionBriefs } from "@/lib/data"
import type { DecisionBrief, BriefRationale } from "@/lib/types"
import { DecisionBriefDialog } from "@/components/decision-brief-dialog"
import { cn } from "@/lib/utils"

const statusStyles: Record<DecisionBrief["status"], { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-blue/15 text-blue border-blue/30" },
  "pending-review": { label: "Pending Review", className: "bg-amber/15 text-amber border-amber/30" },
  finalized: { label: "Finalized", className: "bg-teal/15 text-teal border-teal/30" },
}

function getRecommendationColor(rec: string) {
  if (rec.startsWith("Cleared")) return "text-teal"
  if (rec.startsWith("Restricted")) return "text-amber"
  return "text-red"
}

export default function BriefsPage() {
  const [selectedBrief, setSelectedBrief] = useState<DecisionBrief | null>(null)
  const [briefs, setBriefs] = useState(decisionBriefs)

  function handleFinalize(briefId: string, rationale: BriefRationale) {
    setBriefs((prev) =>
      prev.map((b) =>
        b.id === briefId ? { ...b, status: "finalized" as const, rationale } : b
      )
    )
    setSelectedBrief((prev) =>
      prev && prev.id === briefId ? { ...prev, status: "finalized" as const, rationale } : prev
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Decision Briefs</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            AI-generated clinical reports for athlete readiness decisions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="h-5 text-[10px] bg-amber/10 text-amber border-0">
            {briefs.filter((b) => b.status === "pending-review").length} pending review
          </Badge>
          <Badge variant="secondary" className="h-5 text-[10px] bg-muted text-muted-foreground border-0">
            {briefs.length} total
          </Badge>
        </div>
      </div>

      <div className="grid gap-3">
        {briefs.map((brief) => {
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
                      <Bot className="size-3 text-primary" aria-hidden="true" />
                      <span className="text-[10px] text-muted-foreground">PMIS Agent</span>
                      <span className="text-[10px] text-muted-foreground/50">|</span>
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

              <div className="flex items-center gap-3">
                <span className={cn("text-xs font-medium", getRecommendationColor(brief.recommendation))}>
                  {brief.recommendation}
                </span>
                {brief.conflicts.length > 0 && (
                  <Badge variant="outline" className="text-[9px] bg-red/10 text-red border-red/20 h-4">
                    {brief.conflicts.length} conflict{brief.conflicts.length > 1 ? "s" : ""}
                  </Badge>
                )}
                {brief.uncertaintyFlags.length > 0 && (
                  <Badge variant="outline" className="text-[9px] bg-amber/10 text-amber border-amber/20 h-4">
                    {brief.uncertaintyFlags.length} flag{brief.uncertaintyFlags.length > 1 ? "s" : ""}
                  </Badge>
                )}
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                {brief.summary}
              </p>

              {/* Context completeness bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all", {
                      "bg-teal": brief.contextCompleteness >= 80,
                      "bg-amber": brief.contextCompleteness >= 50 && brief.contextCompleteness < 80,
                      "bg-red": brief.contextCompleteness < 50,
                    })}
                    style={{ width: `${brief.contextCompleteness}%` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {brief.contextCompleteness}% context
                </span>
              </div>
            </Card>
          )
        })}
      </div>

      <DecisionBriefDialog
        brief={selectedBrief}
        open={!!selectedBrief}
        onOpenChange={(o) => !o && setSelectedBrief(null)}
        onFinalize={handleFinalize}
      />
    </div>
  )
}
