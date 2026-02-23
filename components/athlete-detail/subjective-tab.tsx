"use client"

import { Separator } from "@/components/ui/separator"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import type { AthleteDetail, SubjectiveDay } from "@/lib/types"
import { cn } from "@/lib/utils"

function computeTrend(values: number[]): "up" | "down" | "stable" {
  if (values.length < 3) return "stable"
  const recent = values.slice(-3).reduce((a, b) => a + b, 0) / 3
  const older = values.slice(-7, -3).reduce((a, b) => a + b, 0) / Math.min(4, values.slice(-7, -3).length || 1)
  if (recent - older > 0.5) return "up"
  if (older - recent > 0.5) return "down"
  return "stable"
}

function TrendArrow({ trend }: { trend: "up" | "down" | "stable" }) {
  if (trend === "up") return <TrendingUp className="size-3 text-teal" />
  if (trend === "down") return <TrendingDown className="size-3 text-red" />
  return <Minus className="size-3 text-muted-foreground" />
}

function DimensionChart({ data, dimension, label }: { data: SubjectiveDay[]; dimension: keyof SubjectiveDay; label: string }) {
  const values = data.map(d => d[dimension] as number)
  const max = 10
  const trend = computeTrend(values)

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">{label}</span>
        <div className="flex items-center gap-1">
          <span className="text-xs font-semibold tabular-nums text-foreground">{values[values.length - 1]}</span>
          <TrendArrow trend={trend} />
        </div>
      </div>
      <div className="flex items-end gap-px h-10">
        {values.map((v, i) => {
          const heightPct = (v / max) * 100
          const isLast = i === values.length - 1
          return (
            <div
              key={i}
              className={cn("flex-1 rounded-t-sm transition-colors", isLast ? "bg-primary" : "bg-primary/40")}
              style={{ height: `${heightPct}%` }}
              title={`${data[i].date}: ${v}/10`}
            />
          )
        })}
      </div>
    </div>
  )
}

export function SubjectiveTab({ subjectiveData }: { subjectiveData: AthleteDetail["subjectiveData"] }) {
  const { daily, latestComment } = subjectiveData
  const dimensions: { key: keyof SubjectiveDay; label: string }[] = [
    { key: "sleep", label: "Sleep" },
    { key: "fatigue", label: "Fatigue (inverted)" },
    { key: "mood", label: "Mood" },
    { key: "stress", label: "Stress (inverted)" },
    { key: "soreness", label: "Soreness (inverted)" },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-border bg-background p-4">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">
          Daily Wellness — Last 14 Days
        </h3>
        <Separator className="bg-border mb-3" />
        <div className="flex flex-col gap-4">
          {dimensions.map(dim => (
            <DimensionChart key={dim.key} data={daily} dimension={dim.key} label={dim.label} />
          ))}
        </div>
        <div className="flex justify-between text-[9px] text-muted-foreground mt-2">
          <span>{daily[0]?.date.slice(5)}</span>
          <span>{daily[daily.length - 1]?.date.slice(5)}</span>
        </div>
      </div>

      {latestComment && (
        <div className="rounded-lg border border-border bg-background p-4">
          <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">Latest Self-Report</h3>
          <Separator className="bg-border mb-3" />
          <p className="text-xs text-foreground/90 leading-relaxed italic">
            {'"'}{latestComment}{'"'}
          </p>
        </div>
      )}
    </div>
  )
}
