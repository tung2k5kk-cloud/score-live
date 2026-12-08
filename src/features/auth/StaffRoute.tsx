import { useEffect, useState } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { buttonVariants } from '@/components/ui/button'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { useAuth } from './useAuth'

/** Route guard allowing only authenticated users with 'admin' or 'mod' role in public.profiles. */
export function StaffRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  const [checkingRole, setCheckingRole] = useState(true)
  const [isStaff, setIsStaff] = useState(false)

  useEffect(() => {
    if (loading) return
    if (!user || typeof supabase.from !== 'function') {
      Promise.resolve().then(() => {
        setIsStaff(false)
        setCheckingRole(false)
      })
      return
    }

    const table = supabase.from('profiles')
    if (!table || typeof table.select !== 'function') {
      Promise.resolve().then(() => {
        setIsStaff(false)
        setCheckingRole(false)
      })
      return
    }

    let cancelled = false
    table
      .select('role')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (cancelled) return
        const role = (data as { role?: string } | null)?.role
        setIsStaff(role === 'admin' || role === 'mod')
        setCheckingRole(false)
      })

    return () => {
      cancelled = true
    }
  }, [user, loading])

  if (loading || checkingRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b20] p-8 text-sm text-slate-300">
        Đang kiểm tra quyền truy cập...
      </div>
    )
  }

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />

  if (!isStaff) {
    return (
      <MainLayout>
        <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 text-center">
          <h1 className="text-lg font-bold text-white">Không có quyền truy cập</h1>
          <p className="text-sm text-slate-300">
            Trang quản trị chỉ dành cho tài khoản có vai trò <code className="text-sky-300">mod</code>{' '}
            hoặc <code className="text-sky-300">admin</code>.
          </p>
          <Link
            to="/"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'border-white/15 bg-white/5 text-slate-100 hover:bg-white/10',
            )}
          >
            Quay lại trang chủ
          </Link>
        </div>
      </MainLayout>
    )
  }

  return <Outlet />
}
