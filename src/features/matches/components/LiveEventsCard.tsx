import { RefreshCw } from 'lucide-react'
import type { MatchEvent, MatchItem } from '../types'

function EventIcon({ type }: { type: MatchEvent['type'] }) {
  if (type === 'goal') {
    return (
      <span className="rounded-md bg-gradient-to-r from-pink-500 to-fuchsia-500 px-2.5 py-0.5 text-xs font-bold text-white shadow-[0_0_12px_rgba(236,72,153,0.7)]">
        GOAL!
      </span>
    )
  }
  if (type === 'yellow_card') {
    return <span className="inline-block h-4 w-3 rounded-[2px] bg-amber-400" />
  }
  if (type === 'red_card') {
    return <span className="inline-block h-4 w-3 rounded-[2px] bg-rose-500" />
  }
  return <RefreshCw className="size-4 text-emerald-400" />
}

/** Horizontal timeline of key match events (goals, cards, substitutions). */
export function LiveEventsCard({ match }: { match: MatchItem }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
          Live Events
        </h2>
        <span className="text-xs text-slate-400">{match.minuteLabel}</span>
      </div>

      <div className="grid gap-3 rounded-xl border border-white/5 bg-[#0c1029]/70 px-4 py-4 sm:grid-cols-3">
        {match.events.map((ev) => (
          <div key={ev.id} className="flex flex-col items-center gap-1.5 text-center">
            <EventIcon type={ev.type} />
            <span className="text-xs font-medium text-white">{ev.player}</span>
            <span className="text-[11px] text-slate-400">{ev.detail}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
