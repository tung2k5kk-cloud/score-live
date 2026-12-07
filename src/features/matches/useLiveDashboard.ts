import { useMemo, useState } from 'react'
import { MATCHES, TOURNAMENTS } from './data/mockMatches'
import type { MatchStatus } from './types'

export type StatusFilter = 'all' | MatchStatus

/** Manages tournament, status, search filtering, and active spotlight match selection. */
export function useLiveDashboard() {
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMatchId, setSelectedMatchId] = useState<string>(MATCHES[0].id)
  const [showAllTournaments, setShowAllTournaments] = useState(false)

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return MATCHES.filter((match) => {
      if (selectedTournamentId !== 'all' && match.tournamentId !== selectedTournamentId) {
        return false
      }
      if (statusFilter !== 'all' && match.status !== statusFilter) {
        return false
      }
      if (q) {
        const haystack =
          `${match.home.name} ${match.away.name} ${match.tournamentName}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [selectedTournamentId, statusFilter, searchQuery])

  const activeMatch = useMemo(() => {
    const inFiltered = filteredMatches.find((m) => m.id === selectedMatchId)
    if (inFiltered) return inFiltered
    if (filteredMatches.length > 0) return filteredMatches[0]
    return MATCHES.find((m) => m.id === selectedMatchId) ?? MATCHES[0]
  }, [filteredMatches, selectedMatchId])

  const activeTournament = useMemo(() => {
    if (selectedTournamentId !== 'all') {
      return TOURNAMENTS.find((t) => t.id === selectedTournamentId) ?? TOURNAMENTS[0]
    }
    return TOURNAMENTS.find((t) => t.id === activeMatch.tournamentId) ?? TOURNAMENTS[0]
  }, [selectedTournamentId, activeMatch.tournamentId])

  const visibleTournaments = useMemo(
    () => (showAllTournaments ? TOURNAMENTS : TOURNAMENTS.slice(0, 6)),
    [showAllTournaments],
  )

  const featuredTournaments = useMemo(
    () => TOURNAMENTS.filter((t) => t.featured),
    [],
  )

  return {
    tournaments: TOURNAMENTS,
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
    toggleShowAllTournaments: () => setShowAllTournaments((prev) => !prev),
  }
}
