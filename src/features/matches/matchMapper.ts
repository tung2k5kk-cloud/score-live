import type {
  GoalChanceBucket,
  MatchEvent,
  MatchItem,
  MatchStatus,
  PlayerPerformance,
} from './types'

export type DbMatchRow = {
  id: string
  tournament_id: string
  tournament_name: string
  status: MatchStatus
  minute_label: string
  kickoff_label: string
  home_name: string
  home_code: string
  home_score: number
  home_h1: number
  home_h2: number
  home_possession: number
  away_name: string
  away_code: string
  away_score: number
  away_h1: number
  away_h2: number
  away_possession: number
  momentum: number[] | null
  goal_chances: GoalChanceBucket[] | null
  events: MatchEvent[] | null
  top_players: PlayerPerformance[] | null
}

/** Converts a Supabase public.matches row into the dashboard MatchItem shape. */
export function mapDbRowToMatchItem(row: DbMatchRow): MatchItem {
  return {
    id: row.id,
    tournamentId: row.tournament_id,
    tournamentName: row.tournament_name,
    status: row.status,
    minuteLabel: row.minute_label,
    kickoffLabel: row.kickoff_label,
    home: {
      name: row.home_name,
      code: row.home_code,
      score: row.home_score,
      h1: row.home_h1,
      h2: row.home_h2,
      possession: row.home_possession,
    },
    away: {
      name: row.away_name,
      code: row.away_code,
      score: row.away_score,
      h1: row.away_h1,
      h2: row.away_h2,
      possession: row.away_possession,
    },
    momentum: Array.isArray(row.momentum) ? row.momentum : [],
    goalChances: Array.isArray(row.goal_chances) ? row.goal_chances : [],
    events: Array.isArray(row.events) ? row.events : [],
    topPlayers: Array.isArray(row.top_players) ? row.top_players : [],
  }
}
