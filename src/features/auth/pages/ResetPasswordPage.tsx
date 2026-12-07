import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { AuthShell } from '../components/AuthShell'
import { PasswordInput } from '../components/PasswordInput'
import { mapAuthError } from '../mapAuthError'
import { resetSchema, type ResetValues } from '../schemas'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)
  const [expired, setExpired] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true)
        setExpired(false)
      }
    })

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setReady(true)
        setExpired(false)
      }
    })

    const timer = setTimeout(() => {
      setExpired(true)
    }, 3500)

    return () => {
      clearTimeout(timer)
      sub.subscription.unsubscribe()
    }
  }, [])

  const onSubmit = async ({ password }: ResetValues) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      toast.error(mapAuthError(error.message))
      return
    }
    await supabase.auth.signOut({ scope: 'others' })
    toast.success('Đổi mật khẩu thành công')
    navigate('/', { replace: true })
  }

  if (!ready) {
    return (
      <AuthShell
        title="Đặt lại mật khẩu"
        description={expired ? 'Không thể xác thực liên kết' : 'Đang xác minh liên kết...'}
      >
        {expired ? (
          <div className="space-y-4 text-sm text-slate-200">
            <p className="text-rose-300">Liên kết không hợp lệ hoặc đã hết hạn.</p>
            <Link
              to="/forgot-password"
              className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-gradient-to-r from-sky-400 to-fuchsia-500 text-sm font-semibold text-slate-950 transition hover:opacity-90"
            >
              Yêu cầu liên kết mới
            </Link>
          </div>
        ) : (
          <p className="py-4 text-center text-sm text-slate-300">
            Đang kiểm tra phiên khôi phục mật khẩu...
          </p>
        )}
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Đặt lại mật khẩu mới"
      description="Nhập mật khẩu mới cho tài khoản ScoreLive của bạn"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-slate-200">
            Mật khẩu mới
          </Label>
          <PasswordInput
            id="password"
            placeholder="Tối thiểu 8 ký tự gồm chữ và số"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
          {errors.password && (
            <p className="text-xs text-rose-400">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword" className="text-slate-200">
            Nhập lại mật khẩu mới
          </Label>
          <PasswordInput
            id="confirmPassword"
            placeholder="Nhập lại mật khẩu mới"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-rose-400">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 w-full bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90"
        >
          {isSubmitting ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
        </Button>
      </form>
    </AuthShell>
  )
}
