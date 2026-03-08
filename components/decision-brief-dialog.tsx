"use client"

import { useState } from "react"
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
  Lock,
  Shield,
  TrendingDown,
  TrendingUp,
  Minus,
  User,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Progress } from "@/components/ui/progress"
import type { DecisionBrief, DecisionChoice, BriefRationale } from "@/lib/types"
import { cn } from "@/lib/utils"
import { finalizeDecision } from "@/lib/api"

const statusStyles: Record<DecisionBrief["status"], { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-blue/15 text-blue border-blue/30" },
  "pending-review": { label: "Pending Review", className: "bg-amber/15 text-amber border-amber/30" },
  finalized: { label: "Finalized", className: "bg-teal/15 text-teal border-teal/30" },
}

const severityStyles: Record<string, string> = {
  Moderate: "bg-amber/15 text-amber border-amber/30",
  High: "bg-red/15 text-red border-red/30",
  Critical: "bg-red/20 text-red border-red/50",
}

const decisionOptions: { value: DecisionChoice; label: string }[] = [
  { value: "clear-full", label: "Clear: Full Activity" },
  { value: "clear-modified", label: "Clear: Modified Activity" },
  { value: "not-cleared", label: "Not Cleared" },
  { value: "escalate", label: "Escalate" },
]

const trendIcon = {
  up: <TrendingUp className="size-3" />,
  down: <TrendingDown className="size-3" />,
  stable: <Minus className="size-3" />,
}

interface DecisionBriefDialogProps {
  brief: DecisionBrief | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onFinalize?: (briefId: string, rationale: BriefRationale) => void
}

function ConfidenceBadge({ confidence }: { confidence: number }) {
  return (
    <span
      className={cn("text-[10px] font-semibold tabular-nums px-1.5 py-0.5 rounded", {
        "bg-teal/15 text-teal": confidence >= 70,
        "bg-amber/15 text-amber": confidence >= 40 && confidence < 70,
        "bg-red/15 text-red": confidence < 40,
      })}
    >
      {confidence}%
    </span>
  )
}

function ContextRing({ percentage }: { percentage: number }) {
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference
  const color = percentage >= 80 ? "var(--teal)" : percentage >= 50 ? "var(--amber)" : "var(--red)"

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width="72" height="72" viewBox="0 0 72 72" className="transform -rotate-90">
        <circle cx="36" cy="36" r={radius} fill="none" stroke="var(--border)" strokeWidth="5" />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: 72, height: 72 }}>
        <span className="text-sm font-bold text-foreground tabular-nums">{percentage}%</span>
      </div>
      <span className="text-[10px] text-muted-foreground">Context Completeness</span>
    </div>
  )
}

export function DecisionBriefDialog({ brief, open, onOpenChange, onFinalize }: DecisionBriefDialogProps) {
  const [selectedDecision, setSelectedDecision] = useState<DecisionChoice | null>(null)
  const [selectedFactors, setSelectedFactors] = useState<string[]>([])
  const [tradeOffs, setTradeOffs] = useState("")
  const [dissentingViews, setDissentingViews] = useState("")
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [localStatus, setLocalStatus] = useState<DecisionBrief["status"] | null>(null)
  const [localRationale, setLocalRationale] = useState<BriefRationale | null>(null)

  if (!brief) return null

  const currentStatus = localStatus ?? brief.status
  const currentRationale = localRationale ?? brief.rationale
  const ss = statusStyles[currentStatus]
  const isPending = currentStatus === "pending-review"
  const isFinalized = currentStatus === "finalized"

  function toggleFactor(factor: string) {
    setSelectedFactors((prev) =>
      prev.includes(factor) ? prev.filter((f) => f !== factor) : [...prev, factor]
    )
  }

  function handleSubmit() {
    setShowConfirmation(true)
  }

  async function handleConfirmFinalize() {
    if (!selectedDecision) return
    const rationale: BriefRationale = {
      decision: selectedDecision,
      keyFactors: selectedFactors,
      tradeOffs,
      dissentingViews,
      submittedAt: new Date().toISOString(),
      submittedBy: "Dr. Sarah Chen",
    }
    
    // Call the finalize-decision webhook
    await finalizeDecision({
      briefId: brief.id,
      athleteId: brief.athleteId,
      athleteName: brief.athleteName,
      decision: selectedDecision,
      keyFactors: selectedFactors,
      tradeOffs,
      dissentingViews,
      submittedBy: "Dr. Sarah Chen",
      submittedAt: rationale.submittedAt,
      confidence: brief.confidence,
    })
    
    setLocalRationale(rationale)
    setLocalStatus("finalized")
    setShowConfirmation(false)
    onFinalize?.(brief.id, rationale)
  }

  function getDecisionLabel(choice: DecisionChoice) {
    return decisionOptions.find((o) => o.value === choice)?.label ?? choice
  }

  // Highlight data references in reasoning path
  function renderReasoningPath(text: string) {
    const patterns = [
      /(\d+\/10)/g,
      /(ACWR\s*[\d.]+)/gi,
      /(\d+%)/g,
      /(Phase\s*\d)/gi,
      /(\d+,?\d*\s*AU)/gi,
      /('.*?')/g,
    ]
    let result = text
    patterns.forEach((pattern) => {
      result = result.replace(
        pattern,
        '<span class="underline decoration-primary/50 decoration-1 underline-offset-2 text-foreground font-medium">$1</span>'
      )
    })
    return result
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-card text-card-foreground border-border p-0">
        {/* Header */}
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
              Decision Brief
            </span>
            <Badge variant="outline" className={cn("text-[10px] h-5", ss.className)}>
              {ss.label}
            </Badge>
          </div>
          <DialogTitle className="text-foreground flex items-center gap-2">
            {brief.athleteName}
            <Badge variant="secondary" className="text-[10px] bg-muted text-muted-foreground border-0">
              {brief.position}
            </Badge>
          </DialogTitle>
          <DialogDescription asChild>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>{new Date(brief.generatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
              <Separator orientation="vertical" className="h-3 bg-border" />
              <span className="flex items-center gap-1">
                <Bot className="size-3 text-primary" />
                Generated by PMIS Agent
              </span>
              <Separator orientation="vertical" className="h-3 bg-border" />
              <span className="flex items-center gap-1">
                Confidence: <ConfidenceBadge confidence={brief.confidence} />
              </span>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5 p-6 pt-4">
          {/* Section: Status Summary */}
          <section>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3">
              Status Summary
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {(["medical", "load", "subjective", "rehab"] as const).map((key) => {
                const data = brief.statusSummary[key]
                return (
                  <div key={key} className="rounded-lg border border-border bg-background p-3 flex flex-col gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {key}
                    </span>
                    <span className="text-xs font-medium text-foreground leading-snug">
                      {data.status}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{data.source}</span>
                    <ConfidenceBadge confidence={data.confidence} />
                  </div>
                )
              })}
            </div>
            <div className="flex items-center justify-center mt-3 relative">
              <ContextRing percentage={brief.contextCompleteness} />
            </div>
          </section>

          <Separator className="bg-border" />

          {/* Section: Conflicts Detected */}
          {brief.conflicts.length > 0 && (
            <section>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3 flex items-center gap-1.5">
                <AlertTriangle className="size-3 text-red" />
                Conflicts Detected ({brief.conflicts.length})
              </h3>
              <div className="flex flex-col gap-3">
                {brief.conflicts.map((conflict, i) => (
                  <div key={conflict.id} className="rounded-lg border border-red/20 bg-red/5 p-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-xs font-semibold text-foreground">
                        {i + 1}. {conflict.description}
                      </p>
                      <Badge variant="outline" className={cn("text-[9px] shrink-0", severityStyles[conflict.severity])}>
                        {conflict.severity}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-md bg-background/50 px-2.5 py-2 border border-border">
                        <span className="text-[10px] text-muted-foreground block">{conflict.sourceA.label}</span>
                        <span className="text-[11px] font-medium text-foreground">{conflict.sourceA.value}</span>
                        <span className="text-[9px] text-muted-foreground block mt-0.5">{conflict.sourceA.timestamp}</span>
                      </div>
                      <div className="rounded-md bg-background/50 px-2.5 py-2 border border-border">
                        <span className="text-[10px] text-muted-foreground block">{conflict.sourceB.label}</span>
                        <span className="text-[11px] font-medium text-foreground">{conflict.sourceB.value}</span>
                        <span className="text-[9px] text-muted-foreground block mt-0.5">{conflict.sourceB.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Section: Uncertainty Flags */}
          {brief.uncertaintyFlags.length > 0 && (
            <section>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3">
                Uncertainty Flags
              </h3>
              <div className="flex flex-col gap-2">
                <TooltipProvider>
                  {brief.uncertaintyFlags.map((flag) => (
                    <div key={flag.id} className="flex items-start gap-2.5 rounded-lg border border-amber/20 bg-amber/5 px-3 py-2.5">
                      <AlertTriangle className="size-3.5 text-amber shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs text-foreground">{flag.description}</span>
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button className="shrink-0 rounded p-0.5 hover:bg-muted transition-colors" aria-label="What this means">
                            <Info className="size-3.5 text-muted-foreground" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="max-w-xs bg-popover text-popover-foreground border-border">
                          <p className="text-xs">{flag.detail}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  ))}
                </TooltipProvider>
              </div>
            </section>
          )}

          <Separator className="bg-border" />

          {/* Section: Reasoning Path */}
          <section>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3 flex items-center gap-1.5">
              <Bot className="size-3 text-primary" />
              Reasoning Path
            </h3>
            <div className="rounded-lg border border-border bg-background p-4">
              <p
                className="text-xs text-muted-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderReasoningPath(brief.reasoningPath) }}
              />
            </div>
          </section>

          <Separator className="bg-border" />

          {/* Section: Recommended Owner & Escalation */}
          <section>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3">
              Recommended Owner & Escalation
            </h3>
            <div className="rounded-lg border border-border bg-background p-4 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <User className="size-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-foreground">{brief.recommendedOwner.name}</span>
                  <span className="text-[10px] text-muted-foreground block">{brief.recommendedOwner.role}</span>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{brief.recommendedOwner.rationale}</p>
              <Separator className="bg-border" />
              <div className="flex items-center gap-4 text-[11px]">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <ChevronRight className="size-3" />
                  <span>Escalation: <span className="text-foreground">{brief.escalation.path}</span></span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-[11px]">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="size-3" />
                  <span>Deadline: <span className="text-foreground">{brief.escalation.deadline}</span></span>
                </div>
                <Badge variant="secondary" className="text-[9px] bg-amber/10 text-amber border-0">
                  {brief.escalation.window} remaining
                </Badge>
              </div>
            </div>
          </section>

          <Separator className="bg-border" />

          {/* Section: Rationale Capture (interactive or read-only) */}
          {isPending && (
            <section>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3 flex items-center gap-1.5">
                <Shield className="size-3 text-primary" />
                Rationale Capture
              </h3>

              {/* Decision Selector */}
              <div className="flex flex-col gap-3">
                <Label className="text-xs text-foreground">Decision</Label>
                <div className="grid grid-cols-2 gap-2">
                  {decisionOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSelectedDecision(opt.value)}
                      className={cn(
                        "rounded-lg border px-3 py-2.5 text-xs text-left transition-all",
                        selectedDecision === opt.value
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:bg-muted/50"
                      )}
                    >
                      <span className={cn("flex items-center gap-2", selectedDecision === opt.value && "font-semibold")}>
                        <span className={cn(
                          "size-3 rounded-full border-2 flex items-center justify-center shrink-0",
                          selectedDecision === opt.value ? "border-primary" : "border-muted-foreground/40"
                        )}>
                          {selectedDecision === opt.value && (
                            <span className="size-1.5 rounded-full bg-primary" />
                          )}
                        </span>
                        {opt.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Key Factors */}
                <div className="flex flex-col gap-2">
                  <Label className="text-xs text-foreground">Key factors in this decision</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {brief.keyFactorOptions.map((factor) => (
                      <button
                        key={factor}
                        type="button"
                        onClick={() => toggleFactor(factor)}
                        className={cn(
                          "rounded-md border px-2.5 py-1 text-[11px] transition-all",
                          selectedFactors.includes(factor)
                            ? "border-primary bg-primary/10 text-foreground font-medium"
                            : "border-border bg-background text-muted-foreground hover:border-primary/30"
                        )}
                      >
                        {factor}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Trade-offs */}
                <div className="flex flex-col gap-2">
                  <Label className="text-xs text-foreground">Trade-offs acknowledged</Label>
                  <Textarea
                    value={tradeOffs}
                    onChange={(e) => setTradeOffs(e.target.value)}
                    placeholder="What risks are you accepting with this decision?"
                    className="min-h-[72px] bg-background border-border text-foreground text-xs placeholder:text-muted-foreground/60 resize-none"
                  />
                </div>

                {/* Dissenting Views */}
                <div className="flex flex-col gap-2">
                  <Label className="text-xs text-foreground">Dissenting views</Label>
                  <Textarea
                    value={dissentingViews}
                    onChange={(e) => setDissentingViews(e.target.value)}
                    placeholder="Were any stakeholders not aligned? Capture their perspective."
                    className="min-h-[72px] bg-background border-border text-foreground text-xs placeholder:text-muted-foreground/60 resize-none"
                  />
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={!selectedDecision}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 text-xs font-semibold mt-1"
                >
                  Finalize Decision
                </Button>
              </div>
            </section>
          )}

          {/* Finalized Rationale (read-only) */}
          {isFinalized && currentRationale && (
            <section>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3 flex items-center gap-1.5">
                <Lock className="size-3 text-teal" />
                Finalized Rationale
              </h3>
              <div className="rounded-lg border border-teal/20 bg-teal/5 p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-teal" />
                    <span className="text-xs font-semibold text-foreground">
                      {getDecisionLabel(currentRationale.decision)}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(currentRationale.submittedAt).toLocaleString()} by {currentRationale.submittedBy}
                  </span>
                </div>
                {currentRationale.keyFactors.length > 0 && (
                  <div>
                    <span className="text-[10px] text-muted-foreground block mb-1">Key factors:</span>
                    <div className="flex flex-wrap gap-1">
                      {currentRationale.keyFactors.map((f) => (
                        <Badge key={f} variant="secondary" className="text-[10px] bg-muted text-muted-foreground border-0">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {currentRationale.tradeOffs && (
                  <div>
                    <span className="text-[10px] text-muted-foreground block mb-1">Trade-offs:</span>
                    <p className="text-xs text-foreground">{currentRationale.tradeOffs}</p>
                  </div>
                )}
                {currentRationale.dissentingViews && (
                  <div>
                    <span className="text-[10px] text-muted-foreground block mb-1">Dissenting views:</span>
                    <p className="text-xs text-foreground">{currentRationale.dissentingViews}</p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Confirmation Dialog */}
        {showConfirmation && selectedDecision && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60">
            <div className="rounded-lg border border-border bg-card p-6 shadow-xl max-w-md w-full mx-4 flex flex-col gap-4">
              <h4 className="text-sm font-semibold text-foreground">Confirm Decision</h4>
              <div className="rounded-md bg-background border border-border p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Athlete</span>
                  <span className="text-xs font-medium text-foreground">{brief.athleteName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Decision</span>
                  <span className="text-xs font-semibold text-foreground">{getDecisionLabel(selectedDecision)}</span>
                </div>
                {selectedFactors.length > 0 && (
                  <div>
                    <span className="text-[10px] text-muted-foreground block mb-1">Key factors:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedFactors.map((f) => (
                        <Badge key={f} variant="secondary" className="text-[9px] bg-muted text-muted-foreground border-0">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {tradeOffs && (
                  <div>
                    <span className="text-[10px] text-muted-foreground">Trade-offs:</span>
                    <p className="text-[11px] text-foreground mt-0.5">{tradeOffs}</p>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                This action will finalize the decision brief and lock the rationale. This cannot be undone.
              </p>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmation(false)}
                  className="text-xs h-8 border-border text-foreground"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmFinalize}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs h-8"
                >
                  Confirm & Finalize
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
