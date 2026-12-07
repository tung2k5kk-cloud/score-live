export type MatchStatus = 'live' | 'upcoming' | 'finished'

export type MatchEventType = 'goal' | 'yellow_card' | 'red_card' | 'substitution'

export type MatchEvent = {
  id: string
  minute: number
  type: MatchEventType
  team: 'home' | 'away'
  player: string
  detail: string
}

export type TeamSide = {
  name: string
  code: string
  score: number
  h1: number
  h2: number
  possession: number
}

export type GoalChanceBucket = {
  label: string
  value: number
}

export type PlayerPerformance = {
  name: string
  rating: number
}

export type MatchItem = {
  id: string
  tournamentId: string
  tournamentName: string
  status: MatchStatus
  minuteLabel: string
  kickoffLabel: string
  home: TeamSide
  away: TeamSide
  momentum: number[]
  goalChances: GoalChanceBucket[]
  events: MatchEvent[]
  topPlayers: PlayerPerformance[]
}

export type StandingRow = {
  rank: number
  team: string
  played: number
  gd: string
  points: number
}

export type TournamentItem = {
  id: string
  name: string
  regionCode: string
  regionName: string
  featured?: boolean
  standings: StandingRow[]
}
