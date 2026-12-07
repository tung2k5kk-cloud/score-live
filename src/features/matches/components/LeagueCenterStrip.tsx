import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import type { MatchItem, TournamentItem } from '../types'
import type { StatusFilter } from '../useLiveDashboard'

type LeagueCenterStripProps = {
  featuredTournaments: TournamentItem[]
  selectedTournamentId: string
  onSelectTournament: (id: string) => void
  matches: MatchItem[]
  activeMatchId: string
  onSelectMatch: (id: string) => void
  statusFilter: StatusFilter
  onStatusFilterChange: (filter: StatusFilter) => void
  searchQuery: string
  onSearchChange: (q: string) => void
}

const STATUS_TABS: Array<{ id: StatusFilter; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'live', label: 'Đang đá' },
  { id: 'upcoming', label: 'Sắp đá' },
  { id: 'finished', label: 'Kết thúc' },
]

/** Top dashboard strip: quick region/league selector and interactive match fixture cards. */
export function LeagueCenterStrip({
  featuredTournaments,
  selectedTournamentId,
  onSelectTournament,
  matches,
  activeMatchId,
  onSelectMatch,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchChange,
}: LeagueCenterStripProps) {
  return (
    <section className="grid gap-4 lg:grid-cols-12">
      <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md lg:col-span-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
            League Center
          </h2>
          {selectedTournamentId !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectTournament('all')}
              className="text-[11px] font-medium text-sky-300 hover:underline"
            >
              Xem tất cả
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {featuredTournaments.map((item) => {
            const isSelected = selectedTournamentId === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onSelectTournament(isSelected ? 'all' : item.id)
                }
                aria-pressed={isSelected}
                className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 text-xs transition ${
                  isSelected
                    ? 'border-sky-400/70 bg-sky-500/15 text-white shadow-[0_0_16px_rgba(56,189,248,0.25)]'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-400/30 to-pink-500/30 text-xs font-bold text-white ring-1 ring-white/20">
                  {item.regionCode}
                </span>
                <span className="truncate font-medium">{item.regionName}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md lg:col-span-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
            Lịch thi đấu &amp; Kết quả Live
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm đội hoặc giải..."
                aria-label="Tìm trận đấu"
                className="h-7 w-36 border-white/15 bg-[#0c1029]/80 pl-8 text-xs text-white placeholder:text-slate-500 sm:w-44"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0c1029]/70 p-0.5">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onStatusFilterChange(tab.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                    statusFilter === tab.id
                      ? 'bg-sky-500/25 text-sky-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {matches.length === 0 ? (
          <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-white/15 text-xs text-slate-400">
            Không tìm thấy trận đấu phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {matches.slice(0, 4).map((match) => {
              const isSelected = match.id === activeMatchId
              return (
                <button
                  key={match.id}
                  type="button"
                  onClick={() => onSelectMatch(match.id)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                    isSelected
                      ? 'border-fuchsia-500/60 bg-gradient-to-r from-sky-500/15 via-[#151c45] to-fuchsia-500/15 shadow-[0_0_18px_rgba(217,70,239,0.22)]'
                      : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'
                  }`}
                >
                  <div className="min-w-0 flex-1 text-center">
                    <div className="mx-auto mb-1 flex size-8 items-center justify-center rounded-full bg-sky-500/20 text-[11px] font-bold text-sky-200 ring-1 ring-sky-400/40">
                      {match.home.code}
                    </div>
                    <p className="truncate text-xs font-medium text-slate-200">
                      {match.home.name}
                    </p>
                  </div>

                  <div className="px-2 text-center">
                    <p className="text-sm font-bold tracking-wider text-white">
                      {match.status === 'upcoming'
                        ? 'VS'
                        : `${match.home.score} - ${match.away.score}`}
                    </p>
                    <p
                      className={`text-[10px] font-medium ${
                        match.status === 'live' ? 'text-rose-400' : 'text-sky-300'
                      }`}
                    >
                      {match.status === 'live' ? `● ${match.minuteLabel}` : match.minuteLabel}
                    </p>
                  </div>

                  <div className="min-w-0 flex-1 text-center">
                    <div className="mx-auto mb-1 flex size-8 items-center justify-center rounded-full bg-pink-500/20 text-[11px] font-bold text-pink-200 ring-1 ring-pink-400/40">
                      {match.away.code}
                    </div>
                    <p className="truncate text-xs font-medium text-slate-200">
                      {match.away.name}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
