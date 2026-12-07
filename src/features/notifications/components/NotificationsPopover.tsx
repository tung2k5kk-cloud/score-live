import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { supabase } from '@/lib/supabase'

type NotificationItem = {
  id: string
  title: string
  body: string
  match_id: string | null
  is_read: boolean
  created_at: string
  fromDb?: boolean
}

const DEFAULT_MATCH_ALERTS: NotificationItem[] = [
  {
    id: 'alert-mci-liv',
    title: 'Trận cầu tâm điểm đang LIVE',
    body: 'Manchester City 2 - 2 Liverpool (Phút 65\')',
    match_id: 'mci-liv',
    is_read: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'alert-vn-th',
    title: 'ASEAN Championship',
    body: 'Vietnam đang dẫn Thailand 2 - 1 (Phút 78\')',
    match_id: 'vn-th',
    is_read: false,
    created_at: new Date().toISOString(),
  },
]

/** Bell icon trigger and dropdown panel showing personal or live-match notifications. */
export function NotificationsPopover() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<NotificationItem[]>(DEFAULT_MATCH_ALERTS)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user || typeof supabase.from !== 'function') {
      return
    }
    let cancelled = false

    const table = supabase.from('notifications')
    if (!table || typeof table.select !== 'function') return
    const eqQuery = table
      .select('id, title, body, match_id, is_read, created_at')
      .eq('user_id', user.id)
    if (!eqQuery || typeof eqQuery.order !== 'function') return

    eqQuery
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data, error }) => {
        if (cancelled || error || !data || data.length === 0) return
        setItems(
          (data as NotificationItem[]).map((row) => ({ ...row, fromDb: true })),
        )
      })

    return () => {
      cancelled = true
    }
  }, [user])

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const unreadCount = items.filter((item) => !item.is_read).length

  const handleMarkAllRead = async () => {
    const dbIds = items.filter((i) => i.fromDb && !i.is_read).map((i) => i.id)
    setItems((prev) => prev.map((item) => ({ ...item, is_read: true })))

    if (dbIds.length > 0 && typeof supabase.from === 'function') {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .in('id', dbIds)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Thông báo"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="relative inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10"
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-2 size-2 rounded-full bg-pink-500 shadow-[0_0_8px_#ec4899]" />
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Danh sách thông báo"
          className="absolute right-0 mt-2 w-80 rounded-2xl border border-sky-400/30 bg-[#121738]/95 p-3 shadow-[0_12px_36px_rgba(8,11,32,0.85)] backdrop-blur-md"
        >
          <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-semibold tracking-wider text-white uppercase">
              Thông báo ({unreadCount})
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-300 hover:underline"
              >
                <CheckCheck className="size-3.5" />
                Đánh dấu đã đọc
              </button>
            )}
          </div>

          <ul className="max-h-64 space-y-2 overflow-y-auto">
            {items.map((item) => (
              <li
                key={item.id}
                className={`rounded-xl border p-2.5 text-xs transition ${
                  item.is_read
                    ? 'border-white/5 bg-white/[0.03] text-slate-400'
                    : 'border-sky-400/30 bg-sky-500/10 text-slate-100'
                }`}
              >
                <p className="font-semibold text-white">{item.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-300">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
