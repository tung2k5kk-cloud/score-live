import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound, ShieldCheck, UserCircle2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { PasswordInput } from '../components/PasswordInput'
import { mapAuthError } from '../mapAuthError'
import {
  resetSchema,
  updateProfileSchema,
  type ResetValues,
  type UpdateProfileValues,
} from '../schemas'
import { useAuth } from '../useAuth'
import { isFallbackUsername } from '../usernameUtils'

type ProfileRow = {
  id: string
  username: string
  avatar_url: string | null
  role: 'user' | 'mod' | 'admin'
  created_at: string
}

export function AccountPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<ProfileRow | null>(null)
  const [loadingProfile, setLoadingProfile] = useState(true)

  const profileForm = useForm<UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { username: '' },
  })

  const passwordForm = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  useEffect(() => {
    if (!user) return
    let cancelled = false

    supabase
      .from('profiles')
      .select('id, username, avatar_url, role, created_at')
      .eq('id', user.id)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          toast.error('Không thể tải thông tin hồ sơ')
        } else if (data) {
          const row = data as ProfileRow
          setProfile(row)
          profileForm.reset({ username: row.username })
        }
        setLoadingProfile(false)
      })

    return () => {
      cancelled = true
    }
  }, [user, profileForm])

  const onUpdateProfile = async (values: UpdateProfileValues) => {
    if (!user) return
    const { data, error } = await supabase
      .from('profiles')
      .update({ username: values.username })
      .eq('id', user.id)
      .select('id, username, avatar_url, role, created_at')
      .single()

    if (error) {
      if (error.code === '23505') {
        const msg = 'Tên hiển thị này đã có người sử dụng'
        profileForm.setError('username', { message: msg })
        toast.error(msg)
        return
      }
      toast.error('Không thể cập nhật hồ sơ, vui lòng thử lại')
      return
    }

    if (data) {
      setProfile(data as ProfileRow)
    }
    toast.success('Đã cập nhật tên hiển thị')
  }

  const onChangePassword = async ({ password }: ResetValues) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      toast.error(mapAuthError(error.message))
      return
    }
    passwordForm.reset()
    toast.success('Đổi mật khẩu thành công')
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121738]/85 p-5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-sky-400/30 to-fuchsia-500/30 text-sky-300 ring-1 ring-sky-400/40">
              <UserCircle2 className="size-7" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">
                {profile?.username ?? user?.email ?? 'Tài khoản'}
              </h1>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>

          {profile && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
              <ShieldCheck className="size-3.5" />
              Vai trò: {profile.role}
            </span>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Hồ sơ cá nhân */}
          <Card className="border border-white/10 bg-[#121738]/85 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-base text-white">Hồ sơ cá nhân</CardTitle>
              <CardDescription className="text-slate-300">
                Cập nhật tên hiển thị công khai khi bình luận trận đấu
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingProfile ? (
                <p className="text-sm text-slate-400">Đang tải hồ sơ...</p>
              ) : (
                <form
                  onSubmit={profileForm.handleSubmit(onUpdateProfile)}
                  className="space-y-4"
                  noValidate
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="account-email" className="text-slate-200">
                      Email
                    </Label>
                    <Input
                      id="account-email"
                      value={user?.email ?? ''}
                      disabled
                      className="h-10 border-white/10 bg-white/5 text-slate-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="account-username" className="text-slate-200">
                      Tên hiển thị
                    </Label>
                    {profile && isFallbackUsername(profile.username) && (
                      <p className="text-xs text-sky-300">
                        Bạn đang dùng tên hiển thị mặc định. Hãy chọn tên riêng cho tài khoản của mình.
                      </p>
                    )}
                    <Input
                      id="account-username"
                      placeholder="vd: football_fan"
                      className="h-10 border-white/15 bg-[#0c1029]/80 text-white placeholder:text-slate-500"
                      aria-invalid={!!profileForm.formState.errors.username}
                      {...profileForm.register('username')}
                    />
                    {profileForm.formState.errors.username && (
                      <p className="text-xs text-rose-400">
                        {profileForm.formState.errors.username.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={profileForm.formState.isSubmitting}
                    className="h-10 w-full bg-gradient-to-r from-sky-400 to-fuchsia-500 font-semibold text-slate-950 hover:opacity-90"
                  >
                    {profileForm.formState.isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Đổi mật khẩu */}
          <Card className="border border-white/10 bg-[#121738]/85 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-white">
                <KeyRound className="size-4 text-sky-300" />
                Đổi mật khẩu
              </CardTitle>
              <CardDescription className="text-slate-300">
                Mật khẩu mới tối thiểu 8 ký tự gồm chữ cái và chữ số
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={passwordForm.handleSubmit(onChangePassword)}
                className="space-y-4"
                noValidate
              >
                <div className="space-y-1.5">
                  <Label htmlFor="new-password" className="text-slate-200">
                    Mật khẩu mới
                  </Label>
                  <PasswordInput
                    id="new-password"
                    placeholder="Nhập mật khẩu mới"
                    autoComplete="new-password"
                    aria-invalid={!!passwordForm.formState.errors.password}
                    {...passwordForm.register('password')}
                  />
                  {passwordForm.formState.errors.password && (
                    <p className="text-xs text-rose-400">
                      {passwordForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirm-new-password" className="text-slate-200">
                    Nhập lại mật khẩu mới
                  </Label>
                  <PasswordInput
                    id="confirm-new-password"
                    placeholder="Nhập lại mật khẩu mới"
                    autoComplete="new-password"
                    aria-invalid={!!passwordForm.formState.errors.confirmPassword}
                    {...passwordForm.register('confirmPassword')}
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-rose-400">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="outline"
                  disabled={passwordForm.formState.isSubmitting}
                  className="h-10 w-full border-white/15 bg-white/5 text-slate-100 hover:bg-white/10"
                >
                  {passwordForm.formState.isSubmitting
                    ? 'Đang cập nhật...'
                    : 'Cập nhật mật khẩu'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
}
