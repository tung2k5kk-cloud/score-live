import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { AuthShell } from '../components/AuthShell'
import { GoogleAuthButton } from '../components/GoogleAuthButton'
import { PasswordInput } from '../components/PasswordInput'
import { mapAuthError } from '../mapAuthError'
import { loginSchema, type LoginValues } from '../schemas'

type RedirectState = {
  from?: { pathname?: string }
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const fromPath = (location.state as RedirectState | null)?.from?.pathname ?? '/'

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: LoginValues) => {
    const { error } = await supabase.auth.signInWithPassword(values)
    if (error) {
      toast.error(mapAuthError(error.message))
      return
    }
    navigate(fromPath, { replace: true })
  }

  return (
    <AuthShell
      title="Đăng nhập"
      description="Chào mừng trở lại ScoreLive"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-slate-200">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className="h-10 border-white/15 bg-[#0c1029]/80 text-white placeholder:text-slate-500"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
          {errors.email && <p className="text-xs text-rose-400">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-slate-200">
              Mật khẩu
            </Label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-sky-300 hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <PasswordInput
            id="password"
            placeholder="Nhập mật khẩu"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
          {errors.password && (
            <p className="text-xs text-rose-400">{errors.password.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 w-full bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90"
        >
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </Button>

        <div className="relative flex items-center py-1">
          <div className="h-px flex-1 bg-white/10" />
          <span className="px-3 text-xs text-slate-400">Hoặc</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <GoogleAuthButton />

        <p className="text-center text-xs text-slate-400">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-medium text-sky-300 hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
