"use client"

import { Separator } from "@/components/ui/separator"
import { Check, Circle } from "lucide-react"
import type { AthleteDetail, RehabPhase } from "@/lib/types"
import { cn } from "@/lib/utils"

const phases: RehabPhase[] = ["Phase 1", "Phase 2", "Phase 3", "Return to Play"]

function PhaseStepper({ currentPhase }: { currentPhase: RehabPhase }) {
  const currentIdx = phases.indexOf(currentPhase)

  return (
    <div className="flex items-center gap-0">
      {phases.map((phase, i) => {
        const isComplete = i < currentIdx
        const isCurrent = i === currentIdx
        return (
          <div key={phase} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex items-center justify-center size-7 rounded-full border-2 transition-colors",
                  isComplete && "bg-teal border-teal",
                  isCurrent && "border-primary bg-primary/10",
                  !isComplete && !isCurrent && "border-border bg-background"
                )}
              >
                {isComplete ? (
                  <Check className="size-3.5 text-background" />
                ) : isCurrent ? (
                  <Circle className="size-2 fill-primary text-primary" />
                ) : (
                  <span className="text-[9px] text-muted-foreground">{i + 1}</span>
                )}
              </div>
              <span className={cn(
                "text-[9px] mt-1 whitespace-nowrap",
                isCurrent ? "text-foreground font-semibold" : "text-muted-foreground"
              )}>
                {phase}
              </span>
            </div>
            {i < phases.length - 1 && (
              <div className={cn("h-px w-6 mx-1 mb-4", isComplete ? "bg-teal" : "bg-border")} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export function RehabTab({ rehabData }: { rehabData: NonNullable<AthleteDetail["rehabData"]> }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-border bg-background p-4">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Phase Progress</h3>
        <Separator className="bg-border mb-4" />
        <PhaseStepper currentPhase={rehabData.currentPhase} />
      </div>

      <div className="rounded-lg border border-border bg-background p-4">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Milestone Checklist</h3>
        <Separator className="bg-border mb-3" />
        <div className="flex flex-col gap-2">
          {rehabData.milestones.map(ms => (
            <div key={ms.id} className="flex items-center gap-2.5">
              <div className={cn(
                "flex items-center justify-center size-5 rounded-full shrink-0",
                ms.completed ? "bg-teal" : "border border-border bg-background"
              )}>
                {ms.completed && <Check className="size-3 text-background" />}
              </div>
              <div className="flex-1 min-w-0">
                <span className={cn(
                  "text-xs",
                  ms.completed ? "text-foreground" : "text-muted-foreground"
                )}>
                  {ms.label}
                </span>
              </div>
              {ms.date && (
                <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">{ms.date.slice(5)}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-background p-4">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Rehab Lead Notes</h3>
        <Separator className="bg-border mb-3" />
        <div className="flex flex-col">
          {rehabData.notes.map((note, i) => (
            <div key={note.id} className="relative pl-4 pb-5 last:pb-0">
              <div className="absolute left-0 top-1.5 size-2 rounded-full bg-primary" aria-hidden="true" />
              {i < rehabData.notes.length - 1 && (
                <div className="absolute left-[3px] top-3.5 bottom-0 w-px bg-border" aria-hidden="true" />
              )}
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-foreground">{note.date}</span>
                <span className="text-[10px] text-muted-foreground">{note.author}</span>
              </div>
              <p className="text-xs text-foreground/90 leading-relaxed">{note.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function NoRehabData() {
  return (
    <div className="rounded-lg border border-border bg-background p-6 flex flex-col items-center justify-center gap-2">
      <p className="text-xs text-muted-foreground">This athlete is not currently in a rehab program.</p>
    </div>
  )
}
