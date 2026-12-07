import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { AuthShell } from '../components/AuthShell'
import { forgotSchema, type ForgotValues } from '../schemas'

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async ({ email }: ForgotValues) => {
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    // Không tiết lộ email có tồn tại hay không
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <AuthShell
        title="Đã tiếp nhận yêu cầu"
        description="Vui lòng kiểm tra email của bạn"
      >
        <div className="space-y-4 text-sm text-slate-200">
          <p className="leading-relaxed">
            Nếu email này đã đăng ký, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu trong ít phút.
          </p>
          <Link
            to="/login"
            className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-white/15 bg-white/5 text-sm font-medium text-slate-100 transition hover:bg-white/10"
          >
            Quay lại đăng nhập
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Quên mật khẩu"
      description="Nhập email tài khoản để nhận liên kết đặt lại mật khẩu"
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

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 w-full bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90"
        >
          {isSubmitting ? 'Đang gửi...' : 'Gửi hướng dẫn đặt lại'}
        </Button>

        <p className="text-center text-xs text-slate-400">
          Nhớ mật khẩu rồi?{' '}
          <Link to="/login" className="font-medium text-sky-300 hover:underline">
            Đăng nhập
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
