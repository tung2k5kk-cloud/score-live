import type { MatchItem } from '../types'

/** Builds a smooth SVG polyline path from match momentum samples (-50..50). */
function buildMomentumPath(samples: number[]): string {
  if (samples.length === 0) return 'M0,40 L400,40'
  const stepX = 400 / Math.max(samples.length - 1, 1)
  return samples
    .map((val, index) => {
      const x = Math.round(index * stepX)
      const clamped = Math.max(-50, Math.min(50, val))
      const y = Math.round(40 - clamped * 0.65)
      return `${index === 0 ? 'M' : 'L'}${x},${y}`
    })
    .join(' ')
}

/** Displays attacking pressure momentum over the match timeline. */
export function MatchMomentumCard({ match }: { match: MatchItem }) {
  const path = buildMomentumPath(match.momentum)

  return (
    <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
          Match Momentum
        </h2>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-sky-400" />
            {match.home.code}
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-pink-500" />
            {match.away.code}
          </span>
        </div>
      </div>

      <div className="h-24 w-full overflow-hidden rounded-xl border border-white/5 bg-[#0c1029]/80 p-2">
        <svg viewBox="0 0 400 80" className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id={`momentum-${match.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="55%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <line
            x1="0"
            y1="40"
            x2="400"
            y2="40"
            stroke="rgba(255,255,255,0.12)"
            strokeDasharray="4 4"
          />
          <path
            d={path}
            fill="none"
            stroke={`url(#momentum-${match.id})`}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  )
}
