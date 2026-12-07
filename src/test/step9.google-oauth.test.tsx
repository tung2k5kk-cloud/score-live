import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '@/features/auth/authContext'
import { AccountPage } from '@/features/auth/pages/AccountPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { isFallbackUsername } from '@/features/auth/usernameUtils'
import { HomePage } from '@/features/home/HomePage'

const { mockSupabase, mockToast } = vi.hoisted(() => ({
  mockSupabase: {
    auth: {
      signInWithOAuth: vi.fn(),
      updateUser: vi.fn(),
    },
    from: vi.fn(),
  },
  mockToast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock('@/lib/supabase', () => ({ supabase: mockSupabase }))
vi.mock('sonner', () => ({ toast: mockToast }))

function mockProfilesTable(options: {
  username: string
  updateError?: { code?: string; message?: string } | null
}) {
  const selectSingle = vi.fn().mockResolvedValue({
    data: {
      id: 'u-google-1',
      username: options.username,
      avatar_url: null,
      role: 'user',
      created_at: '2026-12-07T00:00:00Z',
    },
    error: null,
  })
  const selectEq = vi.fn(() => ({ single: selectSingle }))
  const select = vi.fn(() => ({ eq: selectEq }))

  const updateEq = vi.fn().mockResolvedValue({ error: options.updateError ?? null })
  const update = vi.fn(() => ({ eq: updateEq }))

  mockSupabase.from.mockReturnValue({ select, update })
  return { update, updateEq }
}

describe('Bước 9 — Đăng nhập Google OAuth & chọn tên hiển thị lần đầu', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('isFallbackUsername nhận diện đúng tên dự phòng user_xxxxxxxx', () => {
    expect(isFallbackUsername('user_1234abcd')).toBe(true)
    expect(isFallbackUsername('user_A1B2C3D4')).toBe(true)
    expect(isFallbackUsername('score_fan')).toBe(false)
    expect(isFallbackUsername('user_123')).toBe(false)
    expect(isFallbackUsername('user_zzzzzzzz')).toBe(false)
  })

  it('nút Tiếp tục với Google hiển thị ở LoginPage và RegisterPage và gọi signInWithOAuth', async () => {
    const user = userEvent.setup()
    mockSupabase.auth.signInWithOAuth.mockResolvedValue({ error: null })

    const guestAuth: AuthContextValue = {
      user: null,
      session: null,
      loading: false,
      signOut: vi.fn(),
    }

    const view1 = render(
      <AuthContext.Provider value={guestAuth}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    await user.click(screen.getByRole('button', { name: /Tiếp tục với Google/i }))
    expect(mockSupabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    })
    view1.unmount()

    render(
      <AuthContext.Provider value={guestAuth}>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )
    expect(screen.getByRole('button', { name: /Tiếp tục với Google/i })).toBeInTheDocument()
  })

  it('báo lỗi qua toast nếu signInWithOAuth thất bại', async () => {
    const user = userEvent.setup()
    mockSupabase.auth.signInWithOAuth.mockResolvedValue({
      error: { message: 'OAuth provider error' },
    })

    render(
      <AuthContext.Provider
        value={{ user: null, session: null, loading: false, signOut: vi.fn() }}
      >
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    await user.click(screen.getByRole('button', { name: /Tiếp tục với Google/i }))
    await waitFor(() =>
      expect(mockToast.error).toHaveBeenCalledWith('Đã có lỗi xảy ra, vui lòng thử lại'),
    )
  })

  it('HomePage hiển thị banner chọn tên hiển thị khi user dùng tên tạm user_xxxxxxxx và lưu được tên mới', async () => {
    const user = userEvent.setup()
    const { update } = mockProfilesTable({ username: 'user_a1b2c3d4' })

    render(
      <AuthContext.Provider
        value={{
          user: {
            id: 'u-google-1',
            email: 'gg@scorelive.vn',
            user_metadata: { full_name: 'Tung Do' },
          } as never,
          session: {} as never,
          loading: false,
          signOut: vi.fn(),
        }}
      >
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(
      await screen.findByText('Chọn tên hiển thị cho lần đăng nhập đầu tiên'),
    ).toBeInTheDocument()
    expect(screen.getByText('user_a1b2c3d4')).toBeInTheDocument()

    // Gửi tên không hợp lệ -> hiện lỗi Zod và không gọi update
    const input = screen.getByLabelText('Chọn tên hiển thị')
    await user.type(input, 'a!')
    await user.click(screen.getByRole('button', { name: 'Lưu tên' }))
    expect(await screen.findByText('Tên hiển thị tối thiểu 3 ký tự')).toBeInTheDocument()
    expect(update).not.toHaveBeenCalled()

    // Gửi tên hợp lệ -> gọi update và ẩn banner
    await user.clear(input)
    await user.type(input, 'tung_google')
    await user.click(screen.getByRole('button', { name: 'Lưu tên' }))

    await waitFor(() => expect(update).toHaveBeenCalledWith({ username: 'tung_google' }))
    expect(mockToast.success).toHaveBeenCalledWith('Đã thiết lập tên hiển thị')
    await waitFor(() =>
      expect(
        screen.queryByText('Chọn tên hiển thị cho lần đăng nhập đầu tiên'),
      ).not.toBeInTheDocument(),
    )
  })

  it('HomePage ẩn banner nếu user đã có tên hiển thị riêng', async () => {
    mockProfilesTable({ username: 'custom_fan' })

    render(
      <AuthContext.Provider
        value={{
          user: { id: 'u-google-1', email: 'gg@scorelive.vn', user_metadata: {} } as never,
          session: {} as never,
          loading: false,
          signOut: vi.fn(),
        }}
      >
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    await waitFor(() => expect(mockSupabase.from).toHaveBeenCalledWith('profiles'))
    expect(
      screen.queryByText('Chọn tên hiển thị cho lần đăng nhập đầu tiên'),
    ).not.toBeInTheDocument()
  })

  it('AccountPage nhắc đổi tên nếu đang dùng tên dự phòng và Header hiển thị full_name của Google', async () => {
    mockProfilesTable({ username: 'user_9988aabb' })

    render(
      <AuthContext.Provider
        value={{
          user: {
            id: 'u-google-1',
            email: 'gg@scorelive.vn',
            user_metadata: { full_name: 'Google Fan' },
          } as never,
          session: {} as never,
          loading: false,
          signOut: vi.fn(),
        }}
      >
        <MemoryRouter>
          <AccountPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByRole('link', { name: /Google Fan/i })).toHaveAttribute('href', '/account')
    expect(
      await screen.findByText(/Bạn đang dùng tên hiển thị mặc định/i),
    ).toBeInTheDocument()
  })
})
