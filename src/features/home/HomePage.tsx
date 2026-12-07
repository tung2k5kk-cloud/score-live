import { useSearchParams } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { FirstLoginUsernameBanner } from '@/features/auth/components/FirstLoginUsernameBanner'
import { MatchCommentsSection } from '@/features/comments/components/MatchCommentsSection'
import { LeagueCenterStrip } from '@/features/matches/components/LeagueCenterStrip'
import { LeagueStandingsView } from '@/features/matches/components/LeagueStandingsView'
import { LiveEventsCard } from '@/features/matches/components/LiveEventsCard'
import { MatchMomentumCard } from '@/features/matches/components/MatchMomentumCard'
import { SpotlightMatchCard } from '@/features/matches/components/SpotlightMatchCard'
import { StatsHubCard } from '@/features/matches/components/StatsHubCard'
import { TournamentsSidebar } from '@/features/matches/components/TournamentsSidebar'
import { useLiveDashboard } from '@/features/matches/useLiveDashboard'

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const mode = searchParams.get('mode') === 'league-center' ? 'league-center' : 'interactive'

  const {
    visibleTournaments,
    featuredTournaments,
    filteredMatches,
    activeMatch,
    activeTournament,
    selectedTournamentId,
    setSelectedTournamentId,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    setSelectedMatchId,
    showAllTournaments,
    toggleShowAllTournaments,
  } = useLiveDashboard()

  const handleSelectMatchFromLeagueCenter = (matchId: string) => {
    setSelectedMatchId(matchId)
    setSearchParams({})
  }

  return (
    <MainLayout>
      <div className="space-y-5">
        <FirstLoginUsernameBanner />

        <LeagueCenterStrip
          featuredTournaments={featuredTournaments}
          selectedTournamentId={selectedTournamentId}
          onSelectTournament={setSelectedTournamentId}
          matches={filteredMatches}
          activeMatchId={activeMatch.id}
          onSelectMatch={setSelectedMatchId}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <section className="grid gap-5 lg:grid-cols-[240px_1fr_300px]">
          <TournamentsSidebar
            tournaments={visibleTournaments}
            selectedTournamentId={selectedTournamentId}
            onSelectTournament={setSelectedTournamentId}
            showAll={showAllTournaments}
            onToggleShowAll={toggleShowAllTournaments}
          />

          {mode === 'league-center' ? (
            <div className="lg:col-span-2">
              <LeagueStandingsView
                tournament={activeTournament}
                matches={filteredMatches}
                onSelectMatchAndInspect={handleSelectMatchFromLeagueCenter}
              />
            </div>
          ) : (
            <>
              <div className="space-y-5">
                <SpotlightMatchCard match={activeMatch} />
                <MatchMomentumCard match={activeMatch} />
                <LiveEventsCard match={activeMatch} />
                <MatchCommentsSection
                  matchId={activeMatch.id}
                  matchTitle={`${activeMatch.home.name} vs ${activeMatch.away.name}`}
                />
              </div>

              <StatsHubCard match={activeMatch} />
            </>
          )}
        </section>
      </div>
    </MainLayout>
  )
}
