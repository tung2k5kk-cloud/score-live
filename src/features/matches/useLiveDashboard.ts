import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { MATCHES, TOURNAMENTS } from './data/mockMatches'
import { mapDbRowToMatchItem, type DbMatchRow } from './matchMapper'
import type { MatchItem, MatchStatus } from './types'

export type StatusFilter = 'all' | MatchStatus

/** Manages tournament, status, search filtering, active match selection, and Realtime DB sync. */
export function useLiveDashboard() {
  const [matches, setMatches] = useState<MatchItem[]>(MATCHES)
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMatchId, setSelectedMatchId] = useState<string>(MATCHES[0].id)
  const [showAllTournaments, setShowAllTournaments] = useState(false)

  useEffect(() => {
    if (typeof supabase.from !== 'function') return
    const table = supabase.from('matches')
    if (!table || typeof table.select !== 'function') return

    let cancelled = false

    const selectQuery = table.select('*')
    if (selectQuery && typeof selectQuery.then === 'function') {
      selectQuery.then(({ data, error }) => {
        if (cancelled || error || !data || data.length === 0) return
        setMatches((data as DbMatchRow[]).map(mapDbRowToMatchItem))
      })
    }

    if (typeof supabase.channel !== 'function') {
      return () => {
        cancelled = true
      }
    }

    const channel = supabase
      .channel('matches-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches' },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const deletedId = (payload.old as { id?: string } | null)?.id
            if (!deletedId) return
            setMatches((prev) => prev.filter((item) => item.id !== deletedId))
            return
          }
          const updated = mapDbRowToMatchItem(payload.new as DbMatchRow)
          setMatches((prev) => {
            const exists = prev.some((item) => item.id === updated.id)
            if (exists) {
              return prev.map((item) => (item.id === updated.id ? updated : item))
            }
            return [...prev, updated]
          })
        },
      )
      .subscribe()

    return () => {
      cancelled = true
      if (typeof supabase.removeChannel === 'function') {
        supabase.removeChannel(channel)
      }
    }
  }, [])

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return matches.filter((match) => {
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
  }, [matches, selectedTournamentId, statusFilter, searchQuery])

  const activeMatch = useMemo(() => {
    const inFiltered = filteredMatches.find((m) => m.id === selectedMatchId)
    if (inFiltered) return inFiltered
    if (filteredMatches.length > 0) return filteredMatches[0]
    return matches.find((m) => m.id === selectedMatchId) ?? matches[0]
  }, [matches, filteredMatches, selectedMatchId])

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
    allMatches: matches,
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
