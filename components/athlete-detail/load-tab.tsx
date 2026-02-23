"use client"

import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { AthleteDetail } from "@/lib/types"
import { cn } from "@/lib/utils"

function AcuteChronicGauge({ ratio }: { ratio: number }) {
  const pct = Math.min(ratio / 2, 1) * 100
  const color = ratio <= 1.2 ? "bg-teal" : ratio <= 1.5 ? "bg-amber" : "bg-red"
  const label = ratio <= 1.2 ? "Optimal" : ratio <= 1.5 ? "Elevated" : "Critical"
  const textColor = ratio <= 1.2 ? "text-teal" : ratio <= 1.5 ? "text-amber" : "text-red"

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Acute:Chronic Workload Ratio</span>
        <span className={cn("text-sm font-semibold tabular-nums", textColor)}>{ratio.toFixed(2)}</span>
      </div>
      <div className="relative h-3 w-full rounded-full bg-muted overflow-hidden">
        <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${pct}%` }} />
        <div className="absolute left-[60%] top-0 h-full w-px bg-border" aria-hidden="true" />
        <div className="absolute left-[75%] top-0 h-full w-px bg-border" aria-hidden="true" />
      </div>
      <div className="flex justify-between text-[9px] text-muted-foreground">
        <span>0.0</span>
        <span>1.2</span>
        <span>1.5</span>
        <span>2.0</span>
      </div>
      <span className={cn("text-[10px] font-medium", textColor)}>{label}</span>
    </div>
  )
}

function MiniBarChart({ data }: { data: { date: string; acute: number }[] }) {
  const last28 = data.slice(-28)
  const maxVal = Math.max(...last28.map(d => d.acute))

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-muted-foreground">28-Day Training Load Trend</span>
      <div className="flex items-end gap-px h-20">
        {last28.map((day) => {
          const heightPct = maxVal > 0 ? (day.acute / maxVal) * 100 : 0
          const ratio = last28.find(d => d.date === day.date)
          return (
            <div
              key={day.date}
              className="flex-1 rounded-t-sm bg-primary/60 hover:bg-primary transition-colors"
              style={{ height: `${heightPct}%` }}
              title={`${day.date}: ${day.acute} AU`}
            />
          )
        })}
      </div>
      <div className="flex justify-between text-[9px] text-muted-foreground">
        <span>{last28[0]?.date.slice(5)}</span>
        <span>{last28[last28.length - 1]?.date.slice(5)}</span>
      </div>
    </div>
  )
}

export function LoadTab({ loadData }: { loadData: AthleteDetail["loadData"] }) {
  const latestRatio = loadData.dailyLoad[loadData.dailyLoad.length - 1]?.ratio ?? 0

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-border bg-background p-4">
        <MiniBarChart data={loadData.dailyLoad} />
      </div>

      <div className="rounded-lg border border-border bg-background p-4">
        <AcuteChronicGauge ratio={latestRatio} />
      </div>

      <div className="rounded-lg border border-border bg-background">
        <div className="p-3 border-b border-border">
          <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">
            Session RPE — Last 7 Sessions
          </h3>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="text-[10px]">Date</TableHead>
              <TableHead className="text-[10px]">Type</TableHead>
              <TableHead className="text-[10px]">Duration</TableHead>
              <TableHead className="text-[10px]">RPE</TableHead>
              <TableHead className="text-[10px]">Load (AU)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loadData.sessions.map((s) => (
              <TableRow key={s.date} className="border-border">
                <TableCell className="text-xs tabular-nums">{s.date.slice(5)}</TableCell>
                <TableCell className="text-xs">{s.type}</TableCell>
                <TableCell className="text-xs">{s.duration}</TableCell>
                <TableCell>
                  <span className={cn(
                    "text-xs font-semibold tabular-nums",
                    s.rpe <= 5 ? "text-teal" : s.rpe <= 7 ? "text-amber" : "text-red"
                  )}>
                    {s.rpe}
                  </span>
                </TableCell>
                <TableCell className="text-xs tabular-nums">{s.load}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="p-2 border-t border-border">
          <p className="text-[10px] text-muted-foreground">Data source: Catapult GPS</p>
        </div>
      </div>
    </div>
  )
}
