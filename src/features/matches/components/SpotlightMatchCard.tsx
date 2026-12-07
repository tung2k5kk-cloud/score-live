import { Shield } from 'lucide-react'
import type { MatchItem } from '../types'

const STATUS_BADGE: Record<MatchItem['status'], { label: string; className: string }> = {
  live: {
    label: 'LIVE',
    className: 'bg-rose-500 text-white shadow-[0_0_14px_rgba(244,63,94,0.8)]',
  },
  upcoming: {
    label: 'SẮP ĐÁ',
    className: 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50',
  },
  finished: {
    label: 'KẾT THÚC',
    className: 'bg-slate-600/40 text-slate-200 ring-1 ring-white/15',
  },
}

/** Featured live scoreboard card displaying teams, current score, and half-by-half split. */
export function SpotlightMatchCard({ match }: { match: MatchItem }) {
  const badge = STATUS_BADGE[match.status]

  return (
    <div className="relative overflow-hidden rounded-2xl border border-sky-400/40 bg-gradient-to-br from-[#16204d]/95 via-[#121738]/95 to-[#281642]/95 p-6 shadow-[0_0_32px_rgba(56,189,248,0.16)]">
      <div className="mb-4 flex flex-col items-center gap-1">
        <span className="text-[11px] font-medium tracking-wider text-slate-300 uppercase">
          {match.tournamentName}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold tracking-wider ${badge.className}`}
        >
          {match.status === 'live' && (
            <span className="size-1.5 animate-pulse rounded-full bg-white" />
          )}
          {badge.label}
        </span>
        <span className="text-xs font-medium text-sky-300">{match.minuteLabel}</span>
      </div>

      <div className="grid grid-cols-3 items-center gap-4 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="flex size-16 items-center justify-center rounded-full border-2 border-sky-400/80 bg-sky-500/15 shadow-[0_0_24px_rgba(56,189,248,0.45)] sm:size-20">
            <Shield className="size-8 text-sky-300" />
          </div>
          <p className="text-sm font-semibold text-white">{match.home.name}</p>
        </div>

        <div className="space-y-2">
          <div className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            {match.status === 'upcoming' ? 'VS' : `${match.home.score} - ${match.away.score}`}
          </div>
          {match.status !== 'upcoming' ? (
            <div className="mx-auto inline-grid grid-cols-2 gap-x-4 gap-y-0.5 rounded-lg border border-white/10 bg-black/25 px-3 py-1 text-[11px] text-slate-300">
              <span>H1: {match.home.h1}</span>
              <span>H1: {match.away.h1}</span>
              <span>H2: {match.home.h2}</span>
              <span>H2: {match.away.h2}</span>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Chưa bắt đầu</p>
          )}
        </div>

        <div className="flex flex-col items-center gap-2">
          <div className="flex size-16 items-center justify-center rounded-full border-2 border-pink-400/80 bg-pink-500/15 shadow-[0_0_24px_rgba(236,72,153,0.45)] sm:size-20">
            <Shield className="size-8 text-pink-300" />
          </div>
          <p className="text-sm font-semibold text-white">{match.away.name}</p>
        </div>
      </div>
    </div>
  )
}
