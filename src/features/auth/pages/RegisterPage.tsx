import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { AuthShell } from '../components/AuthShell'
import { GoogleAuthButton } from '../components/GoogleAuthButton'
import { PasswordInput } from '../components/PasswordInput'
import { mapAuthError } from '../mapAuthError'
import { registerSchema, type RegisterValues } from '../schemas'

export function RegisterPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(0)
  const [resending, setResending] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false as unknown as true,
    },
  })

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const onSubmit = async (values: RegisterValues) => {
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { username: values.username },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    })

    if (error) {
      toast.error(mapAuthError(error.message))
      return
    }

    setSubmittedEmail(values.email)
    setCountdown(60)
  }

  const handleResend = async () => {
    if (!submittedEmail || countdown > 0 || resending) return
    setResending(true)
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: submittedEmail,
    })
    setResending(false)

    if (error) {
      toast.error(mapAuthError(error.message))
      return
    }
    toast.success('Đã gửi lại email xác minh')
    setCountdown(60)
  }

  if (submittedEmail) {
    return (
      <AuthShell
        title="Kiểm tra hộp thư của bạn"
        description="Bước cuối cùng để kích hoạt tài khoản ScoreLive"
      >
        <div className="space-y-4 text-sm text-slate-200">
          <p className="leading-relaxed">
            Chúng tôi đã gửi email xác minh tới{' '}
            <span className="font-semibold text-sky-300">{submittedEmail}</span>. Hãy kiểm tra
            hộp thư (cả mục Spam) và bấm vào liên kết để kích hoạt tài khoản.
          </p>

          <Button
            type="button"
            variant="outline"
            disabled={countdown > 0 || resending}
            onClick={handleResend}
            className="w-full border-white/15 bg-white/5 text-slate-100 hover:bg-white/10"
          >
            {resending
              ? 'Đang gửi lại...'
              : countdown > 0
                ? `Gửi lại email (${countdown}s)`
                : 'Gửi lại email'}
          </Button>

          <p className="text-center text-xs text-slate-400">
            Đã xác minh xong?{' '}
            <Link to="/login" className="font-medium text-sky-300 hover:underline">
              Đăng nhập ngay
            </Link>
          </p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Đăng ký tài khoản"
      description="Tham gia ScoreLive để theo dõi trận đấu và bình luận trực tiếp"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="username" className="text-slate-200">
            Tên hiển thị
          </Label>
          <Input
            id="username"
            placeholder="vd: football_fan"
            autoComplete="username"
            className="h-10 border-white/15 bg-[#0c1029]/80 text-white placeholder:text-slate-500"
            aria-invalid={!!errors.username}
            {...register('username')}
          />
          {errors.username && (
            <p className="text-xs text-rose-400">{errors.username.message}</p>
          )}
        </div>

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
          <Label htmlFor="password" className="text-slate-200">
            Mật khẩu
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
            Nhập lại mật khẩu
          </Label>
          <PasswordInput
            id="confirmPassword"
            placeholder="Nhập lại mật khẩu"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-rose-400">{errors.confirmPassword.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-start gap-2.5 text-xs text-slate-300">
            <input
              id="acceptTerms"
              type="checkbox"
              className="mt-0.5 size-4 rounded border-white/20 bg-[#0c1029] accent-sky-400"
              {...register('acceptTerms')}
            />
            <span>
              <label htmlFor="acceptTerms" className="cursor-pointer">
                Tôi đồng ý với{' '}
              </label>
              <Link to="/terms" className="font-medium text-sky-300 hover:underline">
                điều khoản sử dụng
              </Link>{' '}
              <label htmlFor="acceptTerms" className="cursor-pointer">
                và{' '}
              </label>
              <Link to="/privacy" className="font-medium text-sky-300 hover:underline">
                chính sách bảo mật
              </Link>
              <label htmlFor="acceptTerms" className="cursor-pointer">
                {' '}
                của ScoreLive
              </label>
            </span>
          </div>
          {errors.acceptTerms && (
            <p className="text-xs text-rose-400">{errors.acceptTerms.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 w-full bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90"
        >
          {isSubmitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
        </Button>

        <div className="relative flex items-center py-1">
          <div className="h-px flex-1 bg-white/10" />
          <span className="px-3 text-xs text-slate-400">Hoặc</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <GoogleAuthButton />

        <p className="text-center text-xs text-slate-400">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-medium text-sky-300 hover:underline">
            Đăng nhập
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
