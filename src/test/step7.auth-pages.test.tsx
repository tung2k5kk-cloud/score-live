import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '@/features/auth/authContext'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'

const { mockSupabase, mockToast } = vi.hoisted(() => ({
  mockSupabase: {
    auth: {
      signUp: vi.fn(),
      resend: vi.fn(),
      signInWithPassword: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      onAuthStateChange: vi.fn(),
      getSession: vi.fn(),
      updateUser: vi.fn(),
      signOut: vi.fn(),
    },
  },
  mockToast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock('@/lib/supabase', () => ({ supabase: mockSupabase }))
vi.mock('sonner', () => ({ toast: mockToast }))

function renderWithAuth(ui: React.ReactElement, initialEntries: unknown[] = ['/']) {
  const authValue: AuthContextValue = {
    user: null,
    session: null,
    loading: false,
    signOut: vi.fn(),
  }
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={initialEntries as never}>{ui}</MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('Bước 7 — Bốn trang xác thực (Register, Login, Forgot, Reset)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('RegisterPage', () => {
    it('hiển thị lỗi validate từng ô và không gọi signUp khi dữ liệu không hợp lệ', async () => {
      const user = userEvent.setup()
      renderWithAuth(<RegisterPage />)

      await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

      expect(await screen.findByText('Tên hiển thị tối thiểu 3 ký tự')).toBeInTheDocument()
      expect(screen.getByText('Email không hợp lệ')).toBeInTheDocument()
      expect(screen.getByText('Mật khẩu tối thiểu 8 ký tự')).toBeInTheDocument()
      expect(screen.getByText('Bạn cần đồng ý điều khoản')).toBeInTheDocument()
      expect(mockSupabase.auth.signUp).not.toHaveBeenCalled()
    })

    it('gọi signUp, hiển thị màn hình xác minh trung lập và cho gửi lại email sau 60s', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

      mockSupabase.auth.signUp.mockResolvedValue({ error: null })
      mockSupabase.auth.resend.mockResolvedValue({ error: null })

      renderWithAuth(<RegisterPage />)

      await user.type(screen.getByLabelText('Tên hiển thị'), 'score_user')
      await user.type(screen.getByLabelText('Email'), 'user@scorelive.vn')
      await user.type(screen.getByLabelText('Mật khẩu'), 'Password1')
      await user.type(screen.getByLabelText('Nhập lại mật khẩu'), 'Password1')
      await user.click(screen.getByRole('checkbox'))
      await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

      await waitFor(() => expect(mockSupabase.auth.signUp).toHaveBeenCalledTimes(1))
      expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
        email: 'user@scorelive.vn',
        password: 'Password1',
        options: {
          data: { username: 'score_user' },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })

      expect(await screen.findByText(/Chúng tôi đã gửi email xác minh tới/i)).toBeInTheDocument()
      const resendBtn = screen.getByRole('button', { name: /Gửi lại email \(60s\)/i })
      expect(resendBtn).toBeDisabled()

      for (let i = 0; i < 60; i++) {
        await act(async () => {
          vi.advanceTimersByTime(1000)
        })
      }

      const activeResendBtn = screen.getByRole('button', { name: 'Gửi lại email' })
      expect(activeResendBtn).toBeEnabled()
      await user.click(activeResendBtn)

      await waitFor(() =>
        expect(mockSupabase.auth.resend).toHaveBeenCalledWith({
          type: 'signup',
          email: 'user@scorelive.vn',
        }),
      )
      expect(mockToast.success).toHaveBeenCalledWith('Đã gửi lại email xác minh')
    })

    it('hiển thị thông báo lỗi tiếng Việt qua mapAuthError khi signUp thất bại', async () => {
      const user = userEvent.setup()
      mockSupabase.auth.signUp.mockResolvedValue({
        error: { message: 'Too many requests' },
      })

      renderWithAuth(<RegisterPage />)
      await user.type(screen.getByLabelText('Tên hiển thị'), 'score_user')
      await user.type(screen.getByLabelText('Email'), 'user@scorelive.vn')
      await user.type(screen.getByLabelText('Mật khẩu'), 'Password1')
      await user.type(screen.getByLabelText('Nhập lại mật khẩu'), 'Password1')
      await user.click(screen.getByRole('checkbox'))
      await user.click(screen.getByRole('button', { name: 'Đăng ký' }))

      await waitFor(() =>
        expect(mockToast.error).toHaveBeenCalledWith(
          'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút',
        ),
      )
    })
  })

  describe('LoginPage', () => {
    it('chuyển đổi ẩn/hiện mật khẩu và điều hướng về trang trước đó sau khi đăng nhập thành công', async () => {
      const user = userEvent.setup()
      mockSupabase.auth.signInWithPassword.mockResolvedValue({ error: null })

      renderWithAuth(
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/account" element={<div>Đích Tài khoản</div>} />
        </Routes>,
        [{ pathname: '/login', state: { from: { pathname: '/account' } } }],
      )

      const passwordInput = screen.getByLabelText('Mật khẩu')
      expect(passwordInput).toHaveAttribute('type', 'password')
      await user.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }))
      expect(passwordInput).toHaveAttribute('type', 'text')

      await user.type(screen.getByLabelText('Email'), 'fan@scorelive.vn')
      await user.type(passwordInput, 'Password1')
      await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

      await waitFor(() =>
        expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
          email: 'fan@scorelive.vn',
          password: 'Password1',
        }),
      )
      expect(await screen.findByText('Đích Tài khoản')).toBeInTheDocument()
    })

    it('báo lỗi chung khi sai thông tin đăng nhập', async () => {
      const user = userEvent.setup()
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        error: { message: 'Invalid login credentials' },
      })

      renderWithAuth(<LoginPage />)
      await user.type(screen.getByLabelText('Email'), 'fan@scorelive.vn')
      await user.type(screen.getByLabelText('Mật khẩu'), 'wrongpass')
      await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))

      await waitFor(() =>
        expect(mockToast.error).toHaveBeenCalledWith('Email hoặc mật khẩu không đúng'),
      )
    })
  })

  describe('ForgotPasswordPage', () => {
    it('luôn hiển thị thông báo trung lập, không tiết lộ email có tồn tại hay không', async () => {
      const user = userEvent.setup()
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({ error: null })

      renderWithAuth(<ForgotPasswordPage />)
      await user.type(screen.getByLabelText('Email'), 'unknown@scorelive.vn')
      await user.click(screen.getByRole('button', { name: 'Gửi hướng dẫn đặt lại' }))

      await waitFor(() =>
        expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
          'unknown@scorelive.vn',
          { redirectTo: `${window.location.origin}/reset-password` },
        ),
      )
      expect(
        await screen.findByText(
          'Nếu email này đã đăng ký, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu trong ít phút.',
        ),
      ).toBeInTheDocument()
    })
  })

  describe('ResetPasswordPage', () => {
    it('hiển thị thông báo liên kết không hợp lệ/hết hạn nếu không nhận được phiên recovery', async () => {
      vi.useFakeTimers()
      mockSupabase.auth.onAuthStateChange.mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      })
      mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })

      renderWithAuth(<ResetPasswordPage />)

      await act(async () => {
        await Promise.resolve()
        vi.advanceTimersByTime(3600)
      })

      expect(screen.getByText('Liên kết không hợp lệ hoặc đã hết hạn.')).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Yêu cầu liên kết mới' })).toHaveAttribute(
        'href',
        '/forgot-password',
      )
    })

    it('cập nhật mật khẩu mới và đăng xuất thiết bị khác khi có PASSWORD_RECOVERY', async () => {
      let authCb: ((event: string) => void) | undefined
      mockSupabase.auth.onAuthStateChange.mockImplementation((cb) => {
        authCb = cb
        return { data: { subscription: { unsubscribe: vi.fn() } } }
      })
      mockSupabase.auth.getSession.mockResolvedValue({ data: { session: null } })
      mockSupabase.auth.updateUser.mockResolvedValue({ error: null })
      mockSupabase.auth.signOut.mockResolvedValue({ error: null })

      renderWithAuth(
        <Routes>
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/" element={<div>Trang chủ</div>} />
        </Routes>,
        ['/reset-password'],
      )

      act(() => {
        authCb?.('PASSWORD_RECOVERY')
      })

      const newPass = await screen.findByLabelText('Mật khẩu mới')
      fireEvent.change(newPass, { target: { value: 'NewPass123' } })
      fireEvent.change(screen.getByLabelText('Nhập lại mật khẩu mới'), {
        target: { value: 'NewPass123' },
      })
      fireEvent.submit(screen.getByRole('button', { name: 'Cập nhật mật khẩu' }).closest('form')!)

      await waitFor(() =>
        expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({ password: 'NewPass123' }),
      )
      expect(mockSupabase.auth.signOut).toHaveBeenCalledWith({ scope: 'others' })
      expect(mockToast.success).toHaveBeenCalledWith('Đổi mật khẩu thành công')
      expect(await screen.findByText('Trang chủ')).toBeInTheDocument()
    })
  })
})
