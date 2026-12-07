import type { MatchItem, TournamentItem } from '../types'

type LeagueStandingsViewProps = {
  tournament: TournamentItem
  matches: MatchItem[]
  onSelectMatchAndInspect: (matchId: string) => void
}

/** League standings table and match list shown when Header is in LEAGUE CENTER mode. */
export function LeagueStandingsView({
  tournament,
  matches,
  onSelectMatchAndInspect,
}: LeagueStandingsViewProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-sky-400/30 bg-[#121738]/85 p-5 backdrop-blur-md">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
              Bảng xếp hạng
            </p>
            <h2 className="text-lg font-bold text-white">{tournament.name}</h2>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300">
            {tournament.regionName}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2 pr-3 font-medium">#</th>
                <th className="py-2 pr-3 font-medium">Đội bóng</th>
                <th className="px-3 py-2 text-center font-medium">Trận</th>
                <th className="px-3 py-2 text-center font-medium">HS</th>
                <th className="py-2 pl-3 text-right font-medium">Điểm</th>
              </tr>
            </thead>
            <tbody>
              {tournament.standings.map((row) => (
                <tr key={row.team} className="border-b border-white/5 text-slate-200">
                  <td className="py-2.5 pr-3 font-semibold text-sky-300">{row.rank}</td>
                  <td className="py-2.5 pr-3 font-medium text-white">{row.team}</td>
                  <td className="px-3 py-2.5 text-center">{row.played}</td>
                  <td className="px-3 py-2.5 text-center">{row.gd}</td>
                  <td className="py-2.5 pl-3 text-right font-bold text-white">{row.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-5 backdrop-blur-md">
        <h3 className="mb-3 text-xs font-semibold tracking-wider text-slate-300 uppercase">
          Trận đấu trong danh sách ({matches.length})
        </h3>
        <div className="space-y-2">
          {matches.map((match) => (
            <button
              key={match.id}
              type="button"
              onClick={() => onSelectMatchAndInspect(match.id)}
              className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-xs transition hover:border-sky-400/50 hover:bg-white/10"
            >
              <div>
                <p className="font-semibold text-white">
                  {match.home.name} vs {match.away.name}
                </p>
                <p className="text-[11px] text-slate-400">{match.tournamentName}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-white">
                  {match.status === 'upcoming'
                    ? 'VS'
                    : `${match.home.score} - ${match.away.score}`}
                </p>
                <p className="text-[11px] text-sky-300">{match.minuteLabel}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
