import type { MatchItem } from '../types'

type PossessionGaugeProps = {
  label: string
  percentage: number
  strokeColor: string
}

function PossessionGauge({ label, percentage, strokeColor }: PossessionGaugeProps) {
  const radius = 26
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - percentage / 100)

  return (
    <div className="flex flex-col items-center rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="relative flex size-16 items-center justify-center">
        <svg viewBox="0 0 64 64" className="-rotate-90 size-16">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="5"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span className="absolute text-sm font-bold text-white">{percentage}%</span>
      </div>
      <span className="mt-2 truncate text-[11px] text-slate-300">{label}</span>
    </div>
  )
}

/** Right-column match analytics hub: possession rings, goal chances, and top players. */
export function StatsHubCard({ match }: { match: MatchItem }) {
  return (
    <aside className="space-y-5 rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md">
      <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
        Stats Hub
      </h2>

      <div>
        <p className="mb-3 text-[11px] font-medium tracking-wider text-slate-400 uppercase">
          Possession
        </p>
        <div className="grid grid-cols-2 gap-3 text-center">
          <PossessionGauge
            label={match.home.name}
            percentage={match.home.possession}
            strokeColor="#38bdf8"
          />
          <PossessionGauge
            label={match.away.name}
            percentage={match.away.possession}
            strokeColor="#ec4899"
          />
        </div>
      </div>

      <div>
        <p className="mb-3 text-[11px] font-medium tracking-wider text-slate-400 uppercase">
          Goal Chances
        </p>
        <div className="flex h-24 items-end justify-between gap-2 rounded-xl border border-white/10 bg-[#0c1029]/70 px-3 py-2.5">
          {match.goalChances.map((bar) => (
            <div key={bar.label} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-2.5 rounded-full bg-gradient-to-t from-sky-400 via-purple-400 to-pink-500 transition-all"
                style={{ height: `${Math.max(10, bar.value * 0.6)}px` }}
              />
              <span className="text-[10px] text-slate-400">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-[11px] font-medium tracking-wider text-slate-400 uppercase">
          Player Performance
        </p>
        <div className="space-y-2.5">
          {match.topPlayers.map((player) => (
            <div key={player.name} className="space-y-1 text-xs">
              <div className="flex items-center justify-between text-slate-200">
                <span className="truncate">{player.name}</span>
                <span className="font-semibold text-sky-300">{player.rating}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-pink-500 transition-all"
                  style={{ width: `${player.rating}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
