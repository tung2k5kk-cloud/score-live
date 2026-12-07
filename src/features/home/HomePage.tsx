import { ChevronRight, RefreshCw, Shield, Trophy } from 'lucide-react'
import { MainLayout } from '@/components/layout/MainLayout'
import { FirstLoginUsernameBanner } from '@/features/auth/components/FirstLoginUsernameBanner'

const LEAGUE_CHIPS = [
  { name: 'Vietnam', code: 'VN', active: true },
  { name: 'England', code: 'EN', active: false },
  { name: 'Spain', code: 'ES', active: false },
  { name: 'Brazil', code: 'BR', active: false },
]

const TOP_TOURNAMENTS = [
  'World Cup Qualifiers',
  'UEFA Champions League',
  'Premier League',
  'La Liga',
  'Serie A',
  'Bundesliga',
  'V.League 1',
  'ASEAN Championship',
]

const GOAL_CHANCES = [
  { label: "15'", value: 45 },
  { label: "30'", value: 70 },
  { label: "45'", value: 55 },
  { label: "60'", value: 82 },
  { label: "75'", value: 64 },
  { label: "85'", value: 90 },
]

const PLAYER_PERFORMANCE = [
  { name: '1. K. De Bruyne', value: '88%', width: '88%' },
  { name: '2. M. Salah', value: '84%', width: '84%' },
  { name: '3. E. Haaland', value: '79%', width: '79%' },
  { name: '4. V. van Dijk', value: '75%', width: '75%' },
]

export function HomePage() {
  return (
    <MainLayout>
      <div className="space-y-5">
        <FirstLoginUsernameBanner />

        {/* Hàng trên: League Center + Lịch thi đấu & Kết quả Live */}
        <section className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md lg:col-span-5">
            <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-300 uppercase">
              League Center
            </h2>
            <div className="grid grid-cols-4 gap-2.5">
              {LEAGUE_CHIPS.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 text-xs transition ${
                    item.active
                      ? 'border-sky-400/70 bg-sky-500/15 text-white shadow-[0_0_16px_rgba(56,189,248,0.25)]'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-400/30 to-pink-500/30 text-xs font-bold text-white ring-1 ring-white/20">
                    {item.code}
                  </span>
                  <span className="truncate font-medium">{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md lg:col-span-7">
            <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-300 uppercase">
              Lịch thi đấu &amp; Kết quả Live
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-fuchsia-500/50 bg-gradient-to-r from-sky-500/10 via-[#151c45] to-fuchsia-500/10 px-4 py-3 shadow-[0_0_18px_rgba(217,70,239,0.2)]">
                <div className="text-center">
                  <div className="mx-auto mb-1 flex size-9 items-center justify-center rounded-full bg-rose-500/20 text-xs font-bold text-rose-300 ring-1 ring-rose-400/50">
                    VN
                  </div>
                  <p className="text-xs font-medium text-slate-200">Vietnam</p>
                </div>
                <div className="text-center">
                  <p className="text-base font-bold tracking-widest text-white">VS</p>
                  <p className="text-[11px] text-sky-300">20:00 · Hôm nay</p>
                </div>
                <div className="text-center">
                  <div className="mx-auto mb-1 flex size-9 items-center justify-center rounded-full bg-sky-500/20 text-xs font-bold text-sky-300 ring-1 ring-sky-400/50">
                    TH
                  </div>
                  <p className="text-xs font-medium text-slate-200">Thailand</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <div className="text-center">
                  <div className="mx-auto mb-1 flex size-9 items-center justify-center rounded-full bg-rose-500/20 text-xs font-bold text-rose-300 ring-1 ring-rose-400/40">
                    VN
                  </div>
                  <p className="text-xs font-medium text-slate-200">Vietnam</p>
                </div>
                <div className="text-center">
                  <p className="text-base font-bold tracking-widest text-white">VS</p>
                  <p className="text-[11px] text-slate-400">Giao hữu</p>
                </div>
                <div className="text-center">
                  <div className="mx-auto mb-1 flex size-9 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/40">
                    BR
                  </div>
                  <p className="text-xs font-medium text-slate-200">Brazil</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bố cục chính 3 cột */}
        <section className="grid gap-5 lg:grid-cols-[240px_1fr_300px]">
          <aside className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md">
            <div>
              <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                Top Tournaments
              </h2>
              <ul className="space-y-1.5">
                {TOP_TOURNAMENTS.map((league) => (
                  <li key={league}>
                    <button
                      type="button"
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 transition hover:bg-white/10 hover:text-white"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Trophy className="size-3.5 shrink-0 text-sky-400" />
                        <span className="truncate">{league}</span>
                      </span>
                      <ChevronRight className="size-3.5 shrink-0 text-slate-500" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              className="mt-4 w-full rounded-lg border border-white/15 bg-white/5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            >
              View more
            </button>
          </aside>

          <div className="space-y-5">
            <div className="relative overflow-hidden rounded-2xl border border-sky-400/40 bg-gradient-to-br from-[#16204d]/95 via-[#121738]/95 to-[#281642]/95 p-6 shadow-[0_0_32px_rgba(56,189,248,0.16)]">
              <div className="mb-4 flex flex-col items-center gap-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-0.5 text-[11px] font-bold tracking-wider text-white shadow-[0_0_14px_rgba(244,63,94,0.8)]">
                  <span className="size-1.5 animate-pulse rounded-full bg-white" />
                  LIVE
                </span>
                <span className="text-xs font-medium text-sky-300">Phút 65&apos;</span>
              </div>

              <div className="grid grid-cols-3 items-center gap-4 text-center">
                <div className="flex flex-col items-center gap-2">
                  <div className="flex size-16 items-center justify-center rounded-full border-2 border-sky-400/80 bg-sky-500/15 shadow-[0_0_24px_rgba(56,189,248,0.45)] sm:size-20">
                    <Shield className="size-8 text-sky-300" />
                  </div>
                  <p className="text-sm font-semibold text-white">Manchester City</p>
                </div>

                <div className="space-y-2">
                  <div className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                    2 - 2
                  </div>
                  <div className="mx-auto inline-grid grid-cols-2 gap-x-4 gap-y-0.5 rounded-lg border border-white/10 bg-black/25 px-3 py-1 text-[11px] text-slate-300">
                    <span>H1: 1</span>
                    <span>H1: 1</span>
                    <span>H2: 1</span>
                    <span>H2: 1</span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="flex size-16 items-center justify-center rounded-full border-2 border-pink-400/80 bg-pink-500/15 shadow-[0_0_24px_rgba(236,72,153,0.45)] sm:size-20">
                    <Shield className="size-8 text-pink-300" />
                  </div>
                  <p className="text-sm font-semibold text-white">Liverpool</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  Match Momentum
                </h2>
                <span className="text-[11px] text-slate-400">0&apos; — 90&apos;</span>
              </div>
              <div className="h-24 w-full overflow-hidden rounded-xl border border-white/5 bg-[#0c1029]/80 p-2">
                <svg viewBox="0 0 400 80" className="h-full w-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="momentumStroke" x1="0%" y1="0%" x2="100%" y2="0%">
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
                    d="M0,40 Q40,18 80,35 T160,25 T220,52 T300,22 T360,44 T400,28"
                    fill="none"
                    stroke="url(#momentumStroke)"
                    strokeWidth="3"
                  />
                </svg>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  Live Events
                </h2>
                <span className="text-xs text-slate-400">Phút 85&apos;</span>
              </div>
              <div className="relative flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-[#0c1029]/70 px-4 py-4">
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <div className="flex gap-1">
                    <span className="h-4 w-3 rounded-[2px] bg-amber-400" />
                    <span className="h-4 w-3 rounded-[2px] bg-rose-500" />
                  </div>
                  <span className="text-[11px] text-slate-300">Thẻ phạt · 38&apos;</span>
                </div>

                <div className="h-px flex-1 bg-gradient-to-r from-sky-400/40 via-purple-400/40 to-pink-400/40" />

                <div className="flex flex-col items-center gap-1.5 text-center">
                  <RefreshCw className="size-4 text-emerald-400" />
                  <span className="text-[11px] text-slate-300">Thay người · 62&apos;</span>
                </div>

                <div className="h-px flex-1 bg-gradient-to-r from-purple-400/40 to-pink-500/60" />

                <div className="flex flex-col items-center gap-1.5 text-center">
                  <span className="rounded-md bg-gradient-to-r from-pink-500 to-fuchsia-500 px-2.5 py-0.5 text-xs font-bold text-white shadow-[0_0_12px_rgba(236,72,153,0.7)]">
                    GOAL!
                  </span>
                  <span className="text-[11px] text-slate-300">Bàn thắng · 85&apos;</span>
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-5 rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md">
            <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
              Stats Hub
            </h2>

            <div>
              <p className="mb-3 text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                Possession
              </p>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="flex flex-col items-center rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex size-16 items-center justify-center rounded-full border-4 border-pink-500/80 text-sm font-bold text-white shadow-[0_0_16px_rgba(236,72,153,0.35)]">
                    54%
                  </div>
                  <span className="mt-2 text-[11px] text-slate-300">Man City</span>
                </div>
                <div className="flex flex-col items-center rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex size-16 items-center justify-center rounded-full border-4 border-sky-400/80 text-sm font-bold text-white shadow-[0_0_16px_rgba(56,189,248,0.35)]">
                    46%
                  </div>
                  <span className="mt-2 text-[11px] text-slate-300">Liverpool</span>
                </div>
              </div>
            </div>

            <div>
              <p className="mb-3 text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                Goal Chances
              </p>
              <div className="flex h-24 items-end justify-between gap-2 rounded-xl border border-white/10 bg-[#0c1029]/70 px-3 py-2.5">
                {GOAL_CHANCES.map((bar) => (
                  <div key={bar.label} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className="w-2.5 rounded-full bg-gradient-to-t from-sky-400 via-purple-400 to-pink-500"
                      style={{ height: `${bar.value * 0.6}px` }}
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
                {PLAYER_PERFORMANCE.map((player) => (
                  <div key={player.name} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between text-slate-200">
                      <span>{player.name}</span>
                      <span className="font-semibold text-sky-300">{player.value}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-pink-500"
                        style={{ width: player.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </MainLayout>
  )
}
