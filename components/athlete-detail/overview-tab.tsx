"use client"

import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import {
  AlertTriangle,
  Clock,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronDown,
  ChevronUp,
  Circle,
} from "lucide-react"
import type { AthleteDetail, ConfidenceLevel, DataFreshness } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useState } from "react"

function ConfidenceBadge({ level }: { level: ConfidenceLevel }) {
  const config = {
    High: "bg-teal/10 text-teal border-teal/20",
    Medium: "bg-amber/10 text-amber border-amber/20",
    Low: "bg-red/10 text-red border-red/20",
  }
  return (
    <Badge variant="outline" className={cn("text-[10px] h-4 px-1.5", config[level])}>
      {level}
    </Badge>
  )
}

function FreshnessLabel({ freshness }: { freshness: string }) {
  const color = freshness.includes("No data")
    ? "text-red"
    : freshness.includes("ago") && (freshness.includes("d") || freshness.includes("day"))
      ? "text-amber"
      : "text-teal"
  return <span className={cn("text-[10px]", color)}>{freshness}</span>
}

function TrendIcon({ trend }: { trend: "up" | "down" | "stable" }) {
  if (trend === "up") return <TrendingUp className="size-3 text-amber" aria-label="Trending up" />
  if (trend === "down") return <TrendingDown className="size-3 text-red" aria-label="Trending down" />
  return <Minus className="size-3 text-muted-foreground" aria-label="Stable" />
}

function DataFreshnessCard({ freshness }: { freshness: DataFreshness }) {
  const { domains } = freshness

  const rows = [
    { label: "GPS Load", data: domains.gps, threshold: "< 48h" },
    { label: "Rehab", data: domains.rehab, threshold: "< 72h" },
    { label: "Medical", data: domains.medical, threshold: "< 5 days" },
    { label: "Subjective", data: domains.subjective, threshold: "< 24h" },
  ]

  return (
    <div className="rounded-lg border border-border bg-background">
      <div className="p-3 border-b border-border">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">Data Freshness</h3>
      </div>
      <div className="divide-y divide-border">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-foreground">{row.label}</span>
              <span className="text-[10px] text-muted-foreground">({row.threshold})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-xs",
                row.data.isMissing ? "text-red" : row.data.isStale ? "text-amber" : "text-muted-foreground"
              )}>
                {row.data.lastUpdated}
              </span>
              <Circle
                className={cn(
                  "size-2",
                  row.data.isMissing ? "fill-red text-red" : row.data.isStale ? "fill-amber text-amber" : "fill-teal text-teal"
                )}
                aria-hidden="true"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ReadinessSummaryCard({ detail }: { detail: AthleteDetail }) {
  const sections = [
    {
      title: "Medical Status",
      value: detail.medicalClearance.status,
      updated: detail.medicalClearance.lastUpdated,
      source: detail.medicalClearance.source,
      confidence: detail.medicalClearance.confidence,
      freshness: detail.medicalClearance.freshness,
    },
    {
      title: "Load Status",
      value: `A:C Ratio ${detail.loadSummary.acuteChronicRatio.toFixed(2)}`,
      updated: null,
      source: detail.loadSummary.source,
      confidence: detail.loadSummary.confidence,
      freshness: detail.loadSummary.freshness,
      trend: detail.loadSummary.trend,
    },
    {
      title: "Subjective Wellness",
      value: detail.subjectiveSummary.rpe > 0 ? `RPE ${detail.subjectiveSummary.rpe}/10` : "N/A",
      updated: null,
      source: detail.subjectiveSummary.source,
      confidence: detail.subjectiveSummary.confidence,
      freshness: detail.subjectiveSummary.freshness,
      extra: detail.subjectiveSummary.rpe > 0 ? [
        { label: "Sleep", value: detail.subjectiveSummary.sleep },
        { label: "Fatigue", value: detail.subjectiveSummary.fatigue },
        { label: "Mood", value: detail.subjectiveSummary.mood },
      ] : null,
    },
    ...(detail.rehabSummary ? [{
      title: "Rehab Progress",
      value: `${detail.rehabSummary.phase} — ${detail.rehabSummary.percentComplete}%`,
      updated: null,
      source: detail.rehabSummary.source,
      confidence: detail.rehabSummary.confidence,
      freshness: detail.rehabSummary.freshness,
      nextMilestone: detail.rehabSummary.nextMilestone,
      percentComplete: detail.rehabSummary.percentComplete,
    }] : []),
  ]

  return (
    <div className="rounded-lg border border-border bg-background">
      <div className="p-3 border-b border-border">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">Readiness Summary</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2">
        {sections.map((section, i) => (
          <div
            key={section.title}
            className={cn(
              "p-3",
              i < sections.length - 1 && "border-b border-border",
              i % 2 === 0 && "sm:border-r sm:border-border"
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{section.title}</span>
              {"trend" in section && section.trend && <TrendIcon trend={section.trend as "up" | "down" | "stable"} />}
            </div>
            <p className="text-sm font-semibold text-foreground mb-1">{section.value}</p>
            {"nextMilestone" in section && section.nextMilestone && (
              <div className="mb-1">
                <div className="flex items-center gap-2 mb-1">
                  <Progress
                    value={section.percentComplete as number}
                    className="h-1.5 flex-1 bg-muted [&>[data-slot=progress-indicator]]:bg-primary"
                  />
                  <span className="text-[10px] tabular-nums text-muted-foreground">{section.percentComplete}%</span>
                </div>
                <p className="text-[10px] text-muted-foreground">{"Next: "}{section.nextMilestone}</p>
              </div>
            )}
            {"extra" in section && section.extra && (
              <div className="flex gap-3 mb-1">
                {(section.extra as { label: string; value: number }[]).map(sub => (
                  <span key={sub.label} className="text-[10px] text-muted-foreground">
                    {sub.label}: <span className="text-foreground font-medium">{sub.value}</span>
                  </span>
                ))}
              </div>
            )}
            <p className="text-[10px] text-muted-foreground mb-1.5">{section.source}</p>
            <div className="flex items-center gap-2">
              <ConfidenceBadge level={section.confidence} />
              <FreshnessLabel freshness={section.freshness} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ConflictsPanel({ detail }: { detail: AthleteDetail }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const hasConflicts = detail.conflicts.length > 0
  const hasFlags = detail.uncertaintyFlags.length > 0

  if (!hasConflicts && !hasFlags) {
    return (
      <div className="rounded-lg border border-border bg-background p-4">
        <p className="text-xs text-muted-foreground">No active conflicts or data gaps detected.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {hasConflicts && detail.conflicts.map(conflict => (
        <div key={conflict.id} className="rounded-lg border border-amber/40 bg-amber/5 p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertTriangle className="size-3.5 text-amber mt-0.5 shrink-0" aria-hidden="true" />
              <p className="text-xs text-foreground leading-relaxed">{conflict.description}</p>
            </div>
            <button
              onClick={() => setExpanded(p => ({ ...p, [conflict.id]: !p[conflict.id] }))}
              className="shrink-0 text-muted-foreground hover:text-foreground"
              aria-label="Toggle details"
            >
              {expanded[conflict.id] ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
            </button>
          </div>
          {expanded[conflict.id] && (
            <div className="mt-3 grid grid-cols-2 gap-2 pl-5">
              {[conflict.sourceA, conflict.sourceB].map((src, i) => (
                <div key={i} className="rounded border border-border bg-background p-2">
                  <p className="text-[10px] text-muted-foreground mb-0.5">{src.label}</p>
                  <p className="text-xs font-medium text-foreground">{src.value}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{src.source}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {hasFlags && detail.uncertaintyFlags.map(flag => (
        <div key={flag.id} className="rounded-lg border border-red/30 bg-red/5 p-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="size-3.5 text-red mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs text-foreground">{flag.label}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Last submitted: {flag.lastSubmitted}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function OwnershipPanel({ detail, owner }: { detail: AthleteDetail; owner: { name: string; avatar: string; role: string } }) {
  const hasDeadline = detail.escalation.countdown !== "No deadline"

  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Ownership & Escalation</h3>
      <Separator className="bg-border mb-3" />
      <div className="flex items-center gap-2 mb-3">
        <Avatar className="size-7">
          <AvatarFallback className="bg-muted text-[10px] text-foreground">{owner.avatar}</AvatarFallback>
        </Avatar>
        <div>
          <p className="text-xs font-medium text-foreground">{owner.name}</p>
          <p className="text-[10px] text-muted-foreground">{owner.role}</p>
        </div>
      </div>
      {hasDeadline && (
        <>
          <div className="flex items-center gap-2 mb-2">
            <Clock className="size-3.5 text-amber" aria-hidden="true" />
            <span className="text-xs text-foreground font-medium">{detail.escalation.countdown}</span>
            <span className="text-[10px] text-muted-foreground">({detail.escalation.deadline})</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
            <span>
              {"Escalates to: "}<span className="text-foreground font-medium">{detail.escalation.escalatesTo}</span>
              {" ("}{detail.escalation.escalatesToRole}{") if unresolved by "}{detail.escalation.deadlineTime}
            </span>
          </div>
        </>
      )}
      {!hasDeadline && (
        <p className="text-[10px] text-muted-foreground">No active deadline or escalation path.</p>
      )}
    </div>
  )
}

export function OverviewTab({ 
  detail, 
  owner, 
  dataFreshness 
}: { 
  detail: AthleteDetail
  owner: { name: string; avatar: string; role: string }
  dataFreshness?: DataFreshness
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Data Freshness Card - shown above everything if provided */}
      {dataFreshness && <DataFreshnessCard freshness={dataFreshness} />}
      
      <ReadinessSummaryCard detail={detail} />
      
      <div>
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">Conflicts & Alerts</h3>
        <ConflictsPanel detail={detail} />
      </div>
      
      <OwnershipPanel detail={detail} owner={owner} />
    </div>
  )
}
