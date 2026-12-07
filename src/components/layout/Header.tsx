import { useEffect, useState } from 'react'
import { LogOut, ShieldCheck, User } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { useAuth } from '@/features/auth/useAuth'
import { NotificationsPopover } from '@/features/notifications/components/NotificationsPopover'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'

type ModeTab = 'interactive' | 'league-center'

/** Top navigation bar styled after the ScoreLive dark-neon glass dashboard. */
export function Header() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user, loading, signOut } = useAuth()
  const [isStaff, setIsStaff] = useState(false)

  useEffect(() => {
    if (!user || typeof supabase.from !== 'function') {
      Promise.resolve().then(() => setIsStaff(false))
      return
    }
    const table = supabase.from('profiles')
    if (!table || typeof table.select !== 'function') return

    let cancelled = false
    const eqQuery = table.select('role').eq('id', user.id)
    if (!eqQuery || typeof eqQuery.single !== 'function') return

    eqQuery.single().then(({ data }) => {
      if (cancelled) return
      const role = (data as { role?: string } | null)?.role
      setIsStaff(role === 'admin' || role === 'mod')
    })

    return () => {
      cancelled = true
    }
  }, [user])

  const activeTab: ModeTab =
    searchParams.get('mode') === 'league-center' ? 'league-center' : 'interactive'

  const switchMode = (mode: ModeTab) => {
    if (location.pathname !== '/') {
      navigate(mode === 'league-center' ? '/?mode=league-center' : '/')
      return
    }
    setSearchParams(mode === 'league-center' ? { mode: 'league-center' } : {})
  }

  const displayName =
    (user?.user_metadata?.username as string | undefined) ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Tài khoản'

  const handleSignOut = async () => {
    await signOut()
    toast.success('Đã đăng xuất')
    navigate('/', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b102b]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold tracking-wide">
          <span className="text-lg tracking-wider text-white">SCORELIVE</span>
          <span className="rounded-md bg-gradient-to-r from-rose-500 to-pink-500 px-2 py-0.5 text-[11px] font-semibold tracking-normal text-white shadow-[0_0_12px_rgba(244,63,94,0.65)]">
            Live
          </span>
        </Link>

        <nav
          aria-label="Chế độ hiển thị"
          className="hidden items-center rounded-full border border-white/15 bg-[#121840]/90 p-1 sm:flex"
        >
          <button
            type="button"
            onClick={() => switchMode('interactive')}
            className={`rounded-full px-4 py-1 text-xs font-semibold tracking-wider transition ${
              activeTab === 'interactive'
                ? 'bg-gradient-to-r from-sky-500/30 to-fuchsia-500/30 text-white ring-1 ring-sky-400/50'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            INTERACTIVE
          </button>
          <button
            type="button"
            onClick={() => switchMode('league-center')}
            className={`rounded-full px-4 py-1 text-xs font-semibold tracking-wider transition ${
              activeTab === 'league-center'
                ? 'bg-gradient-to-r from-sky-500/30 to-fuchsia-500/30 text-white ring-1 ring-sky-400/50'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            LEAGUE CENTER
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <NotificationsPopover />

          {loading ? (
            <div className="h-8 w-28 animate-pulse rounded-lg bg-white/10" />
          ) : user ? (
            <div className="flex items-center gap-2">
              {isStaff && (
                <Link
                  to="/admin"
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-200 hover:bg-fuchsia-500/25 hover:text-white',
                  )}
                >
                  <ShieldCheck className="size-3.5" />
                  <span className="hidden sm:inline">Quản trị</span>
                </Link>
              )}
              <Link
                to="/account"
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'border-white/15 bg-white/5 text-slate-100 hover:bg-white/10 hover:text-white',
                )}
              >
                <User className="size-3.5 text-sky-300" />
                <span className="max-w-28 truncate">{displayName}</span>
              </Link>
              <Button
                type="button"
                variant="ghost"
                onClick={handleSignOut}
                className="text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </Button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'border-white/15 bg-white/5 text-slate-100 hover:bg-white/10 hover:text-white',
                )}
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className={cn(
                  buttonVariants({ variant: 'default' }),
                  'bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90',
                )}
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
