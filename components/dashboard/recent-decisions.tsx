import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { DecisionEntry } from "@/lib/types"
import { cn } from "@/lib/utils"
import Link from "next/link"

const outcomeColor: Record<string, string> = {
  "Cleared": "text-teal",
  "Restricted": "text-amber",
  "Unavailable": "text-red",
}

function getOutcomeColor(outcome: string) {
  const key = outcome.split(" ")[0]
  return outcomeColor[key] ?? "text-muted-foreground"
}

export function RecentDecisions({
  decisions,
}: {
  decisions: DecisionEntry[]
}) {
  return (
    <section aria-label="Recent decisions">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-foreground">Recent Decisions</h2>
        <Link href="/log" className="text-xs font-medium text-primary hover:underline">
          View All
        </Link>
      </div>
      <div className="flex flex-col gap-1">
        {decisions.map((d) => (
          <Link
            key={d.id}
            href="/log"
            className="flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-muted/50 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Avatar className="size-6 shrink-0">
              <AvatarFallback className="bg-muted text-[9px] text-foreground">
                {d.owner.avatar}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-1 flex-col min-w-0">
              <span className="text-xs font-medium text-foreground truncate">
                {d.athleteName}
              </span>
              <span className={cn("text-[10px] font-medium truncate", getOutcomeColor(d.outcome))}>
                {d.outcome}
              </span>
            </div>
            <Badge variant="secondary" className="h-4 px-1.5 text-[9px] text-muted-foreground shrink-0 bg-muted border-0">
              {d.date}
            </Badge>
          </Link>
        ))}
      </div>
    </section>
  )
}
