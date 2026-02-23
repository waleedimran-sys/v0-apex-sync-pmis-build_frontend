"use client"

import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { MedicalNote } from "@/lib/types"

function NoteCard({ note }: { note: MedicalNote }) {
  return (
    <div className="relative pl-4 pb-6 last:pb-0">
      <div className="absolute left-0 top-1.5 size-2 rounded-full bg-primary" aria-hidden="true" />
      <div className="absolute left-[3px] top-3.5 bottom-0 w-px bg-border last:hidden" aria-hidden="true" />
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-semibold text-foreground">{note.date}</span>
        <span className="text-[10px] text-muted-foreground">{note.author}</span>
      </div>
      <p className="text-xs text-foreground/90 leading-relaxed mb-2">{note.text}</p>
      <div className="flex flex-wrap gap-1.5 mb-1.5">
        {note.tags.map(tag => (
          <Badge key={tag} variant="secondary" className="h-4 px-1.5 text-[9px] bg-muted text-muted-foreground border-0">
            {tag}
          </Badge>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground">{note.source}</p>
    </div>
  )
}

export function MedicalTab({ notes }: { notes: MedicalNote[] }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border border-border bg-background p-4">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">Medical Notes Timeline</h3>
        <Separator className="bg-border mb-4" />
        <div className="flex flex-col">
          {notes.map(note => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      </div>
    </div>
  )
}
