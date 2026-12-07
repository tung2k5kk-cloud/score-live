import { ChevronRight, Trophy } from 'lucide-react'
import type { TournamentItem } from '../types'

type TournamentsSidebarProps = {
  tournaments: TournamentItem[]
  selectedTournamentId: string
  onSelectTournament: (id: string) => void
  showAll: boolean
  onToggleShowAll: () => void
}

/** Left sidebar listing top football tournaments with filter selection and expand toggle. */
export function TournamentsSidebar({
  tournaments,
  selectedTournamentId,
  onSelectTournament,
  showAll,
  onToggleShowAll,
}: TournamentsSidebarProps) {
  return (
    <aside className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md">
      <div>
        <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-300 uppercase">
          Top Tournaments
        </h2>

        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => onSelectTournament('all')}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                selectedTournamentId === 'all'
                  ? 'bg-sky-500/20 font-semibold text-white ring-1 ring-sky-400/40'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <Trophy className="size-3.5 shrink-0 text-sky-400" />
                <span>Tất cả giải đấu</span>
              </span>
              <ChevronRight className="size-3.5 shrink-0 text-slate-500" />
            </button>
          </li>

          {tournaments.map((league) => {
            const isSelected = selectedTournamentId === league.id
            return (
              <li key={league.id}>
                <button
                  type="button"
                  onClick={() => onSelectTournament(isSelected ? 'all' : league.id)}
                  aria-pressed={isSelected}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                    isSelected
                      ? 'bg-sky-500/20 font-semibold text-white ring-1 ring-sky-400/40'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Trophy className="size-3.5 shrink-0 text-sky-400" />
                    <span className="truncate">{league.name}</span>
                  </span>
                  <ChevronRight className="size-3.5 shrink-0 text-slate-500" />
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <button
        type="button"
        onClick={onToggleShowAll}
        className="mt-4 w-full rounded-lg border border-white/15 bg-white/5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
      >
        {showAll ? 'Thu gọn' : 'View more'}
      </button>
    </aside>
  )
}
