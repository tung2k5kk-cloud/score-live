import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { MessageSquare, Send, ShieldAlert, Trash2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { useAuth } from '@/features/auth/useAuth'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { commentSchema, type CommentValues } from '../schemas'
import type { CommentAuthorProfile, MatchCommentItem } from '../types'

type RawCommentRow = {
  id: string
  match_id: string
  user_id: string
  content: string
  created_at: string
  profiles: CommentAuthorProfile | CommentAuthorProfile[] | null
}

function normalizeComment(row: RawCommentRow): MatchCommentItem {
  const profile = Array.isArray(row.profiles) ? (row.profiles[0] ?? null) : row.profiles
  return {
    id: row.id,
    match_id: row.match_id,
    user_id: row.user_id,
    content: row.content,
    created_at: row.created_at,
    profiles: profile,
  }
}

type MatchCommentsSectionProps = {
  matchId: string
  matchTitle: string
}

function formatCommentTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

/** Match-scoped comments feed backed by public.match_comments (FK -> profiles.id). */
export function MatchCommentsSection({ matchId, matchTitle }: MatchCommentsSectionProps) {
  const { user } = useAuth()
  const [comments, setComments] = useState<MatchCommentItem[]>([])
  const [loading, setLoading] = useState(false)
  const [schemaMissing, setSchemaMissing] = useState(false)
  const [currentUserRole, setCurrentUserRole] = useState<'user' | 'mod' | 'admin'>('user')

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CommentValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { content: '' },
  })

  const contentValue = useWatch({ control, name: 'content' }) ?? ''

  useEffect(() => {
    if (typeof supabase.from !== 'function') return
    const table = supabase.from('match_comments')
    if (!table || typeof table.select !== 'function') return
    const eqQuery = table
      .select('id, match_id, user_id, content, created_at, profiles(username, role)')
      .eq('match_id', matchId)
    if (!eqQuery || typeof eqQuery.order !== 'function') return

    let cancelled = false

    Promise.resolve().then(() => {
      if (!cancelled) setLoading(true)
    })

    eqQuery
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          if (error.code === '42P01' || error.code === 'PGRST205') {
            setSchemaMissing(true)
          }
          setComments([])
        } else {
          setSchemaMissing(false)
          const rows = (data as RawCommentRow[] | null) ?? []
          setComments(rows.map(normalizeComment))
        }
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [matchId])

  useEffect(() => {
    if (typeof supabase.channel !== 'function') return

    const channel = supabase
      .channel(`match-comments-${matchId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'match_comments',
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const deletedId = (payload.old as { id?: string } | null)?.id
            if (!deletedId) return
            setComments((prev) => prev.filter((item) => item.id !== deletedId))
            return
          }

          if (payload.eventType === 'INSERT') {
            const insertedId = (payload.new as { id?: string } | null)?.id
            if (!insertedId || typeof supabase.from !== 'function') return
            supabase
              .from('match_comments')
              .select('id, match_id, user_id, content, created_at, profiles(username, role)')
              .eq('id', insertedId)
              .single()
              .then(({ data }) => {
                if (!data) return
                const normalized = normalizeComment(data as RawCommentRow)
                setComments((prev) =>
                  prev.some((c) => c.id === normalized.id) ? prev : [normalized, ...prev],
                )
              })
          }
        },
      )
      .subscribe()

    return () => {
      if (typeof supabase.removeChannel === 'function') {
        supabase.removeChannel(channel)
      }
    }
  }, [matchId])

  useEffect(() => {
    if (!user || typeof supabase.from !== 'function') return
    let cancelled = false

    supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (!cancelled && data?.role) {
          setCurrentUserRole(data.role as 'user' | 'mod' | 'admin')
        }
      })

    return () => {
      cancelled = true
    }
  }, [user])

  const isEmailVerified = Boolean(user?.email_confirmed_at)

  const onSubmit = async (values: CommentValues) => {
    if (!user || typeof supabase.from !== 'function') return

    const { data, error } = await supabase
      .from('match_comments')
      .insert({
        match_id: matchId,
        user_id: user.id,
        content: values.content,
      })
      .select('id, match_id, user_id, content, created_at, profiles(username, role)')
      .single()

    if (error) {
      toast.error('Không thể gửi bình luận. Hãy kiểm tra xác minh email hoặc thử lại.')
      return
    }

    if (data) {
      setComments((prev) => [normalizeComment(data as RawCommentRow), ...prev])
    }
    reset({ content: '' })
    toast.success('Đã đăng bình luận')
  }

  const handleDelete = async (commentId: string) => {
    if (typeof supabase.from !== 'function') return

    const { error } = await supabase
      .from('match_comments')
      .delete()
      .eq('id', commentId)

    if (error) {
      toast.error('Không thể xóa bình luận')
      return
    }

    setComments((prev) => prev.filter((item) => item.id !== commentId))
    toast.success('Đã xóa bình luận')
  }

  const canDeleteComment = (comment: MatchCommentItem) =>
    Boolean(
      user &&
        (user.id === comment.user_id ||
          currentUserRole === 'mod' ||
          currentUserRole === 'admin'),
    )

  return (
    <div className="rounded-2xl border border-white/10 bg-[#121738]/80 p-4 backdrop-blur-md">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-4 text-sky-400" />
          <h2 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
            Bình luận trận đấu
          </h2>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
            {comments.length}
          </span>
        </div>
        <span className="text-[11px] text-slate-400">{matchTitle}</span>
      </div>

      {schemaMissing && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <span>
            Bảng <code className="font-mono">match_comments</code> chưa được tạo trên Supabase.
            Hãy chạy file <code className="font-mono">002_match_comments_notifications.sql</code>{' '}
            trong SQL Editor.
          </span>
        </div>
      )}

      {/* Khung nhập bình luận */}
      {!user ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0c1029]/70 p-3.5 text-xs text-slate-300">
          <span>Đăng nhập tài khoản ScoreLive để tham gia bình luận trực tiếp.</span>
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'border-white/15 bg-white/5 text-slate-100 hover:bg-white/10',
              )}
            >
              Đăng nhập để bình luận
            </Link>
            <Link
              to="/register"
              className={cn(
                buttonVariants({ size: 'sm' }),
                'bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90',
              )}
            >
              Tạo tài khoản
            </Link>
          </div>
        </div>
      ) : !isEmailVerified ? (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          Bạn cần xác minh email trước khi gửi bình luận. Hãy kiểm tra hộp thư của bạn.
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mb-4 space-y-2" noValidate>
          <textarea
            rows={2}
            aria-label="Nội dung bình luận"
            placeholder="Chia sẻ cảm nhận về trận đấu..."
            className="w-full resize-none rounded-xl border border-white/15 bg-[#0c1029]/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            aria-invalid={!!errors.content}
            {...register('content')}
          />
          <div className="flex items-center justify-between gap-2">
            <div>
              {errors.content ? (
                <p className="text-xs text-rose-400">{errors.content.message}</p>
              ) : (
                <span className="text-[11px] text-slate-400">{contentValue.length}/500</span>
              )}
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting || schemaMissing}
              className="bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90"
            >
              <Send className="size-3.5" />
              <span>{isSubmitting ? 'Đang gửi...' : 'Gửi bình luận'}</span>
            </Button>
          </div>
        </form>
      )}

      {/* Danh sách bình luận */}
      {loading ? (
        <p className="py-4 text-center text-xs text-slate-400">Đang tải bình luận...</p>
      ) : comments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 py-5 text-center text-xs text-slate-400">
          Chưa có bình luận nào cho trận đấu này. Hãy là người đầu tiên!
        </p>
      ) : (
        <ul className="space-y-2.5">
          {comments.map((comment) => {
            const username = comment.profiles?.username ?? 'người_dùng'
            const role = comment.profiles?.role ?? 'user'
            return (
              <li
                key={comment.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#0c1029]/70 p-3"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400/30 to-pink-500/30 text-xs font-bold text-white ring-1 ring-white/15">
                    {username.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-sky-300">@{username}</span>
                      {role !== 'user' && (
                        <span className="rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-300 uppercase">
                          {role}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-500">
                        {formatCommentTime(comment.created_at)}
                      </span>
                    </div>
                    <p className="break-words text-xs leading-relaxed text-slate-200">
                      {comment.content}
                    </p>
                  </div>
                </div>

                {canDeleteComment(comment) && (
                  <button
                    type="button"
                    aria-label="Xóa bình luận"
                    onClick={() => handleDelete(comment.id)}
                    className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
