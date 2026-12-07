"use client"

import { useEffect, useState } from "react"
import { Sparkles, AlertTriangle, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { generateAthleteBrief, getLatestAthleteBrief } from "@/lib/api"
import type { DecisionBrief } from "@/lib/types"
import { useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

export function DecisionBriefPanel({ athleteId }: { athleteId: string }) {
  const { user } = useAuth()
  const canGenerate = user?.permissions?.includes("decisions:create")
  const canRead = user?.permissions?.includes("decisions:read")
  const [brief, setBrief] = useState<DecisionBrief | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    if (!canRead) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    const result = await getLatestAthleteBrief(athleteId)
    if (!result.success) {
      setError(result.error || "Unable to load brief")
      setLoading(false)
      return
    }
    setBrief((result.data as DecisionBrief | null) ?? null)
    setLoading(false)
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [athleteId])

  const handleGenerate = async () => {
    setGenerating(true)
    setError(null)
    const result = await generateAthleteBrief(athleteId)
    setGenerating(false)
    if (!result.success || !result.data) {
      setError(result.error || "Brief generation failed")
      return
    }
    setBrief(result.data)
  }

  if (!canRead) {
    return (
      <p className="text-xs text-muted-foreground">
        Your role cannot view decision briefs.
      </p>
    )
  }

  if (loading) {
    return <p className="text-xs text-muted-foreground">Loading decision brief…</p>
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">
            LLM Decision Brief
          </h3>
        </div>
        {canGenerate && (
          <Button
            size="sm"
            className="h-7 text-[10px] gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => void handleGenerate()}
            disabled={generating}
          >
            <RefreshCw className={cn("size-3", generating && "animate-spin")} aria-hidden="true" />
            {generating ? "Generating…" : brief ? "Regenerate" : "Generate brief"}
          </Button>
        )}
      </div>

      {error && <p className="text-xs text-red">{error}</p>}

      {!brief && !error && (
        <div className="rounded-lg border border-dashed border-border p-4">
          <p className="text-xs text-muted-foreground">
            No brief yet. Generate one from this athlete&apos;s WHOOP dummy metrics
            (conflicts, uncertainty, citations — no clinical clearance).
          </p>
        </div>
      )}

      {brief && (
        <div className="rounded-lg border border-border bg-background overflow-hidden">
          <div className="p-3 border-b border-border flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="outline" className="text-[10px] h-5">
                {brief.status}
              </Badge>
              <span className="text-[10px] text-muted-foreground">
                Confidence {brief.confidence}% · Completeness {brief.contextCompleteness}%
              </span>
            </div>
            <p className="text-xs text-foreground leading-relaxed">{brief.summary}</p>
            <p className="text-[10px] text-amber border border-amber/30 bg-amber/10 rounded px-2 py-1.5">
              {(brief as DecisionBrief & { disclaimer?: string }).disclaimer ||
                "PMIS is decision-support only. Humans make readiness/RTP decisions."}
            </p>
          </div>

          <div className="p-3 border-b border-border">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
              Suggested framing (not a clinical order)
            </p>
            <p className="text-xs font-medium text-foreground">{brief.recommendation}</p>
          </div>

          {brief.conflicts?.length > 0 && (
            <div className="p-3 border-b border-border space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Conflicts
              </p>
              {brief.conflicts.map((conflict) => (
                <div key={conflict.id} className="rounded-md border border-border p-2">
                  <div className="flex items-start gap-1.5 mb-1">
                    <AlertTriangle className="size-3 text-amber mt-0.5 shrink-0" aria-hidden="true" />
                    <p className="text-[11px] text-foreground">{conflict.description}</p>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    {conflict.sourceA.label}: {conflict.sourceA.value} vs {conflict.sourceB.label}:{" "}
                    {conflict.sourceB.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {brief.uncertaintyFlags?.length > 0 && (
            <div className="p-3 border-b border-border space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Uncertainty
              </p>
              {brief.uncertaintyFlags.map((flag) => (
                <div key={flag.id}>
                  <p className="text-[11px] text-foreground">{flag.description}</p>
                  <p className="text-[10px] text-muted-foreground">{flag.detail}</p>
                </div>
              ))}
            </div>
          )}

          <div className="p-3 border-b border-border">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
              Supporting WHOOP signals
            </p>
            <div className="grid grid-cols-2 gap-2">
              {brief.supportingData?.map((row) => (
                <div key={row.label} className="rounded-md bg-muted/30 px-2 py-1.5">
                  <p className="text-[10px] text-muted-foreground">{row.label}</p>
                  <p className="text-xs font-medium text-foreground">{row.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
              Reasoning path
            </p>
            <p className="text-[11px] text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {brief.reasoningPath}
            </p>
            <Separator className="my-3 bg-border" />
            <p className="text-[10px] text-muted-foreground">
              Suggested owner:{" "}
              <span className="text-foreground">
                {brief.recommendedOwner?.name} ({brief.recommendedOwner?.role})
              </span>
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              Escalation: {brief.escalation?.path}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
