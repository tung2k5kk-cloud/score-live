import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Sparkles } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'
import { updateProfileSchema, type UpdateProfileValues } from '../schemas'
import { useAuth } from '../useAuth'
import { isFallbackUsername } from '../usernameUtils'

/** Prompts newly onboarded OAuth users (fallback user_xxxxxxxx) to pick a custom username. */
export function FirstLoginUsernameBanner() {
  const { user } = useAuth()
  const [fallbackName, setFallbackName] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { username: '' },
  })

  useEffect(() => {
    if (!user) return
    let cancelled = false

    supabase
      .from('profiles')
      .select('username')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (cancelled || !data?.username) return
        if (isFallbackUsername(data.username)) {
          setFallbackName(data.username)
        } else {
          setFallbackName(null)
        }
      })

    return () => {
      cancelled = true
    }
  }, [user])

  if (!user || !fallbackName || dismissed) return null

  const onSubmit = async (values: UpdateProfileValues) => {
    const { error } = await supabase
      .from('profiles')
      .update({ username: values.username })
      .eq('id', user.id)

    if (error) {
      if (error.code === '23505') {
        const msg = 'Tên hiển thị này đã có người sử dụng'
        setError('username', { message: msg })
        toast.error(msg)
        return
      }
      toast.error('Không thể lưu tên hiển thị, vui lòng thử lại')
      return
    }

    toast.success('Đã thiết lập tên hiển thị')
    setFallbackName(null)
  }

  return (
    <div className="rounded-2xl border border-sky-400/40 bg-gradient-to-r from-sky-500/15 via-[#141a40]/95 to-fuchsia-500/15 p-4 shadow-[0_0_24px_rgba(56,189,248,0.18)] backdrop-blur-md">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
            <Sparkles className="size-4 text-sky-300" />
            Chọn tên hiển thị cho lần đăng nhập đầu tiên
          </p>
          <p className="text-xs text-slate-300">
            Bạn đang dùng tên tạm <span className="font-mono text-sky-300">{fallbackName}</span>.
            Hãy đặt tên riêng (3–20 ký tự không dấu, số hoặc dấu gạch dưới).
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-2 sm:flex-row sm:items-start"
          noValidate
        >
          <div className="space-y-1">
            <Input
              aria-label="Chọn tên hiển thị"
              placeholder="vd: football_fan"
              className="h-9 w-full border-white/15 bg-[#0c1029]/90 text-white placeholder:text-slate-500 sm:w-52"
              aria-invalid={!!errors.username}
              {...register('username')}
            />
            {errors.username && (
              <p className="text-xs text-rose-400">{errors.username.message}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90"
            >
              {isSubmitting ? 'Đang lưu...' : 'Lưu tên'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDismissed(true)}
              className="h-9 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
            >
              Để sau
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
