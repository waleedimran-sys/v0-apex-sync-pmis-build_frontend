import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  value: number
  variant: "default" | "green" | "amber" | "red" | "blue"
}

const variantStyles = {
  default: { badge: "bg-muted text-muted-foreground", dot: "" },
  green: { badge: "bg-teal/15 text-teal border-teal/30", dot: "bg-teal" },
  amber: { badge: "bg-amber/15 text-amber border-amber/30", dot: "bg-amber" },
  red: { badge: "bg-red/15 text-red border-red/30", dot: "bg-red" },
  blue: { badge: "bg-blue/15 text-blue border-blue/30 animate-pulse-blue", dot: "bg-blue" },
}

function StatCard({ label, value, variant }: StatCardProps) {
  const styles = variantStyles[variant]
  return (
    <Card className="flex flex-col gap-1 p-4 bg-card text-card-foreground border-border">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold text-foreground tabular-nums">{value}</span>
        {variant !== "default" && (
          <Badge variant="outline" className={cn("text-[10px] h-5", styles.badge)}>
            {styles.dot && <span className={cn("size-1.5 rounded-full", styles.dot)} aria-hidden="true" />}
            {label.split(" ").pop()}
          </Badge>
        )}
      </div>
    </Card>
  )
}

interface ReadinessBarProps {
  available: number
  modified: number
  unavailable: number
  pending: number
  total: number
}

function ReadinessBar({ available, modified, unavailable, pending, total }: ReadinessBarProps) {
  const pct = (v: number) => (v / total) * 100
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted" role="img" aria-label={`Team readiness: ${available} available, ${modified} modified, ${unavailable} unavailable, ${pending} pending`}>
      <div className="bg-teal transition-all" style={{ width: `${pct(available)}%` }} />
      <div className="bg-amber transition-all" style={{ width: `${pct(modified)}%` }} />
      <div className="bg-red transition-all" style={{ width: `${pct(unavailable)}%` }} />
      <div className="bg-blue transition-all" style={{ width: `${pct(pending)}%` }} />
    </div>
  )
}

export function TeamReadinessOverview({
  total,
  available,
  modified,
  unavailable,
  pending,
}: ReadinessBarProps) {
  return (
    <section aria-label="Team readiness overview">
      <div className="grid grid-cols-5 gap-3">
        <StatCard label="Total Athletes" value={total} variant="default" />
        <StatCard label="Full Availability" value={available} variant="green" />
        <StatCard label="Modified Availability" value={modified} variant="amber" />
        <StatCard label="Unavailable" value={unavailable} variant="red" />
        <StatCard label="Pending Decision" value={pending} variant="blue" />
      </div>
      <div className="mt-3">
        <ReadinessBar
          available={available}
          modified={modified}
          unavailable={unavailable}
          pending={pending}
          total={total}
        />
      </div>
    </section>
  )
}
