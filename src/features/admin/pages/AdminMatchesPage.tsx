import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { PlusCircle, Radio, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { MatchEvent } from '@/features/matches/types'
import { useLiveDashboard } from '@/features/matches/useLiveDashboard'
import { supabase } from '@/lib/supabase'
import {
  adminAddEventSchema,
  adminMatchUpdateSchema,
  type AdminAddEventValues,
  type AdminMatchUpdateValues,
} from '../schemas'

const EVENT_LABELS: Record<AdminAddEventValues['type'], string> = {
  goal: 'GOAL!',
  yellow_card: 'Thẻ vàng',
  red_card: 'Thẻ đỏ',
  substitution: 'Thay người',
}

function buildMatchEvent(values: AdminAddEventValues): MatchEvent {
  return {
    id: `ev-${crypto.randomUUID()}`,
    minute: values.minute,
    type: values.type,
    team: values.team,
    player: values.player,
    detail: `${EVENT_LABELS[values.type]} · ${values.minute}'`,
  }
}

export function AdminMatchesPage() {
  const { allMatches, activeMatch, setSelectedMatchId } = useLiveDashboard()

  const scoreForm = useForm<AdminMatchUpdateValues>({
    resolver: zodResolver(adminMatchUpdateSchema),
    defaultValues: {
      status: activeMatch.status,
      minute_label: activeMatch.minuteLabel,
      home_score: activeMatch.home.score,
      away_score: activeMatch.away.score,
      home_possession: activeMatch.home.possession,
    },
  })

  const eventForm = useForm<AdminAddEventValues>({
    resolver: zodResolver(adminAddEventSchema),
    defaultValues: {
      minute: 75,
      type: 'goal',
      team: 'home',
      player: '',
    },
  })

  useEffect(() => {
    scoreForm.reset({
      status: activeMatch.status,
      minute_label: activeMatch.minuteLabel,
      home_score: activeMatch.home.score,
      away_score: activeMatch.away.score,
      home_possession: activeMatch.home.possession,
    })
  }, [activeMatch, scoreForm])

  const onUpdateScore = async (values: AdminMatchUpdateValues) => {
    if (typeof supabase.from !== 'function') return

    const { error } = await supabase
      .from('matches')
      .update({
        status: values.status,
        minute_label: values.minute_label,
        home_score: values.home_score,
        away_score: values.away_score,
        home_possession: values.home_possession,
        away_possession: 100 - values.home_possession,
        updated_at: new Date().toISOString(),
      })
      .eq('id', activeMatch.id)

    if (error) {
      toast.error('Không thể cập nhật trận đấu (kiểm tra quyền admin/mod hoặc SQL 003)')
      return
    }
    toast.success('Đã cập nhật tỷ số trận đấu')
  }

  const onAddEvent = async (values: AdminAddEventValues) => {
    if (typeof supabase.from !== 'function') return

    const newEvent = buildMatchEvent(values)

    const updatedEvents = [...activeMatch.events, newEvent]
    const { error } = await supabase
      .from('matches')
      .update({
        events: updatedEvents,
        updated_at: new Date().toISOString(),
      })
      .eq('id', activeMatch.id)

    if (error) {
      toast.error('Không thể thêm sự kiện trận đấu')
      return
    }

    eventForm.reset({ ...values, player: '' })
    toast.success('Đã thêm sự kiện mới')
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-400/30 bg-[#121738]/85 p-5 backdrop-blur-md">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-sky-300 uppercase">
              <Radio className="size-3.5 text-rose-400" />
              Admin / Mod Live Control
            </p>
            <h1 className="text-xl font-bold text-white">Quản trị tỷ số &amp; sự kiện trận đấu</h1>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300">
            Đồng bộ Supabase Realtime
          </span>
        </div>

        {/* Chọn trận đấu */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {allMatches.map((match) => {
            const isSelected = match.id === activeMatch.id
            return (
              <button
                key={match.id}
                type="button"
                onClick={() => setSelectedMatchId(match.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? 'border-sky-400/70 bg-sky-500/15 text-white'
                    : 'border-white/10 bg-[#121738]/75 text-slate-300 hover:bg-white/10'
                }`}
              >
                <p className="text-[11px] text-sky-300">{match.tournamentName}</p>
                <p className="mt-0.5 text-sm font-semibold text-white">
                  {match.home.name} {match.home.score} - {match.away.score} {match.away.name}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">{match.minuteLabel}</p>
              </button>
            )
          })}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Form cập nhật tỷ số */}
          <Card className="border border-white/10 bg-[#121738]/85 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {activeMatch.home.name} vs {activeMatch.away.name}
              </CardTitle>
              <CardDescription className="text-slate-300">
                Cập nhật trạng thái, phút thi đấu, tỷ số và kiểm soát bóng
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={scoreForm.handleSubmit(onUpdateScore)}
                className="space-y-4"
                noValidate
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="match-status" className="text-slate-200">
                      Trạng thái
                    </Label>
                    <select
                      id="match-status"
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#0c1029]/90 px-3 text-sm text-white"
                      {...scoreForm.register('status')}
                    >
                      <option value="live">Đang diễn ra (LIVE)</option>
                      <option value="upcoming">Sắp đá</option>
                      <option value="finished">Đã kết thúc</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="match-minute" className="text-slate-200">
                      Nhãn phút / giờ
                    </Label>
                    <Input
                      id="match-minute"
                      className="h-10 border-white/15 bg-[#0c1029]/80 text-white"
                      {...scoreForm.register('minute_label')}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="home-score" className="text-slate-200">
                      Bàn thắng {activeMatch.home.code}
                    </Label>
                    <Input
                      id="home-score"
                      type="number"
                      min={0}
                      className="h-10 border-white/15 bg-[#0c1029]/80 text-white"
                      {...scoreForm.register('home_score', { valueAsNumber: true })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="away-score" className="text-slate-200">
                      Bàn thắng {activeMatch.away.code}
                    </Label>
                    <Input
                      id="away-score"
                      type="number"
                      min={0}
                      className="h-10 border-white/15 bg-[#0c1029]/80 text-white"
                      {...scoreForm.register('away_score', { valueAsNumber: true })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="home-possession" className="text-slate-200">
                    Kiểm soát bóng {activeMatch.home.code} (%)
                  </Label>
                  <Input
                    id="home-possession"
                    type="number"
                    min={0}
                    max={100}
                    className="h-10 border-white/15 bg-[#0c1029]/80 text-white"
                    {...scoreForm.register('home_possession', { valueAsNumber: true })}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={scoreForm.formState.isSubmitting}
                  className="h-10 w-full bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90"
                >
                  <Save className="size-4" />
                  <span>
                    {scoreForm.formState.isSubmitting ? 'Đang lưu...' : 'Lưu tỷ số trận đấu'}
                  </span>
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Form thêm sự kiện */}
          <Card className="border border-white/10 bg-[#121738]/85 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-base text-white">Thêm sự kiện Live Events</CardTitle>
              <CardDescription className="text-slate-300">
                Ghi nhận bàn thắng, thẻ phạt hoặc thay người cho trận đang chọn
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={eventForm.handleSubmit(onAddEvent)}
                className="space-y-4"
                noValidate
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="event-type" className="text-slate-200">
                      Loại sự kiện
                    </Label>
                    <select
                      id="event-type"
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#0c1029]/90 px-3 text-sm text-white"
                      {...eventForm.register('type')}
                    >
                      <option value="goal">Bàn thắng (GOAL!)</option>
                      <option value="yellow_card">Thẻ vàng</option>
                      <option value="red_card">Thẻ đỏ</option>
                      <option value="substitution">Thay người</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="event-team" className="text-slate-200">
                      Đội bóng
                    </Label>
                    <select
                      id="event-team"
                      className="h-10 w-full rounded-lg border border-white/15 bg-[#0c1029]/90 px-3 text-sm text-white"
                      {...eventForm.register('team')}
                    >
                      <option value="home">{activeMatch.home.name}</option>
                      <option value="away">{activeMatch.away.name}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="event-minute" className="text-slate-200">
                      Phút
                    </Label>
                    <Input
                      id="event-minute"
                      type="number"
                      min={0}
                      max={130}
                      className="h-10 border-white/15 bg-[#0c1029]/80 text-white"
                      {...eventForm.register('minute', { valueAsNumber: true })}
                    />
                  </div>

                  <div className="col-span-2 space-y-1.5">
                    <Label htmlFor="event-player" className="text-slate-200">
                      Cầu thủ
                    </Label>
                    <Input
                      id="event-player"
                      placeholder="vd: E. Haaland"
                      className="h-10 border-white/15 bg-[#0c1029]/80 text-white placeholder:text-slate-500"
                      aria-invalid={!!eventForm.formState.errors.player}
                      {...eventForm.register('player')}
                    />
                    {eventForm.formState.errors.player && (
                      <p className="text-xs text-rose-400">
                        {eventForm.formState.errors.player.message}
                      </p>
                    )}
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="outline"
                  disabled={eventForm.formState.isSubmitting}
                  className="h-10 w-full border-white/15 bg-white/5 text-slate-100 hover:bg-white/10"
                >
                  <PlusCircle className="size-4" />
                  <span>
                    {eventForm.formState.isSubmitting ? 'Đang thêm...' : 'Thêm sự kiện'}
                  </span>
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
}
