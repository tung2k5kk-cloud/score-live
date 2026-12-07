import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, RouterProvider, createMemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Header } from '@/components/layout/Header'
import { AuthContext, type AuthContextValue } from '@/features/auth/authContext'
import { AccountPage } from '@/features/auth/pages/AccountPage'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { HomePage } from '@/features/home/HomePage'

const { mockSupabase, mockToast } = vi.hoisted(() => ({
  mockSupabase: {
    auth: {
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

function createProfileQueryMocks(options: {
  initialProfile?: {
    id: string
    username: string
    avatar_url: string | null
    role: 'user' | 'mod' | 'admin'
    created_at: string
  }
  updateResult?: { data: unknown; error: { code?: string; message?: string } | null }
}) {
  const selectSingle = vi.fn().mockResolvedValue({
    data: options.initialProfile ?? null,
    error: null,
  })
  const selectEq = vi.fn(() => ({ single: selectSingle }))
  const select = vi.fn(() => ({ eq: selectEq }))

  const updateSingle = vi.fn().mockResolvedValue(
    options.updateResult ?? {
      data: options.initialProfile,
      error: null,
    },
  )
  const updateSelect = vi.fn(() => ({ single: updateSingle }))
  const updateEq = vi.fn(() => ({ select: updateSelect }))
  const update = vi.fn(() => ({ eq: updateEq }))

  mockSupabase.from.mockReturnValue({ select, update })
  return { update, updateEq }
}

describe('Bước 8 — Header động, Router & Trang /account', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Header hiển thị nút Đăng nhập/Đăng ký khi là khách, và tên + Đăng xuất khi đã đăng nhập', async () => {
    const user = userEvent.setup()
    const signOut = vi.fn().mockResolvedValue(undefined)

    const { rerender } = render(
      <AuthContext.Provider value={{ user: null, session: null, loading: false, signOut }}>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Đăng ký' })).toHaveAttribute('href', '/register')

    rerender(
      <AuthContext.Provider
        value={{
          user: {
            id: 'u-1',
            email: 'fan@scorelive.vn',
            user_metadata: { username: 'tung_score' },
          } as never,
          session: {} as never,
          loading: false,
          signOut,
        }}
      >
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByRole('link', { name: /tung_score/i })).toHaveAttribute('href', '/account')
    await user.click(screen.getByRole('button', { name: /Đăng xuất/i }))
    expect(signOut).toHaveBeenCalledTimes(1)
    expect(mockToast.success).toHaveBeenCalledWith('Đã đăng xuất')
  })

  it('AccountPage đọc hồ sơ, cập nhật username và xử lý lỗi trùng tên (mã 23505)', async () => {
    const user = userEvent.setup()
    const baseProfile = {
      id: 'u-1',
      username: 'old_name',
      avatar_url: null,
      role: 'user' as const,
      created_at: '2026-12-07T00:00:00Z',
    }
    const { update } = createProfileQueryMocks({
      initialProfile: baseProfile,
      updateResult: {
        data: null,
        error: { code: '23505', message: 'duplicate key value' },
      },
    })

    const authValue: AuthContextValue = {
      user: { id: 'u-1', email: 'fan@scorelive.vn', user_metadata: {} } as never,
      session: {} as never,
      loading: false,
      signOut: vi.fn(),
    }

    render(
      <AuthContext.Provider value={authValue}>
        <MemoryRouter>
          <AccountPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(await screen.findByText('Vai trò: user')).toBeInTheDocument()
    const usernameInput = screen.getByLabelText('Tên hiển thị')
    expect(usernameInput).toHaveValue('old_name')

    await user.clear(usernameInput)
    await user.type(usernameInput, 'taken_name')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() => expect(update).toHaveBeenCalledWith({ username: 'taken_name' }))
    expect(await screen.findByText('Tên hiển thị này đã có người sử dụng')).toBeInTheDocument()
    expect(mockToast.error).toHaveBeenCalledWith('Tên hiển thị này đã có người sử dụng')
  })

  it('AccountPage cho phép đổi mật khẩu qua supabase.auth.updateUser', async () => {
    const user = userEvent.setup()
    createProfileQueryMocks({
      initialProfile: {
        id: 'u-1',
        username: 'score_fan',
        avatar_url: null,
        role: 'user',
        created_at: '2026-12-07T00:00:00Z',
      },
    })
    mockSupabase.auth.updateUser.mockResolvedValue({ error: null })

    const authValue: AuthContextValue = {
      user: { id: 'u-1', email: 'fan@scorelive.vn', user_metadata: {} } as never,
      session: {} as never,
      loading: false,
      signOut: vi.fn(),
    }

    render(
      <AuthContext.Provider value={authValue}>
        <MemoryRouter>
          <AccountPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    await screen.findByText('Vai trò: user')
    await user.type(screen.getByLabelText('Mật khẩu mới'), 'NewPass123')
    await user.type(screen.getByLabelText('Nhập lại mật khẩu mới'), 'NewPass123')
    await user.click(screen.getByRole('button', { name: 'Cập nhật mật khẩu' }))

    await waitFor(() =>
      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({ password: 'NewPass123' }),
    )
    expect(mockToast.success).toHaveBeenCalledWith('Đổi mật khẩu thành công')
  })

  it('Router chặn truy cập /account khi chưa đăng nhập và chuyển về /login', async () => {
    const memoryRouter = createMemoryRouter(
      [
        { path: '/', element: <HomePage /> },
        { path: '/login', element: <LoginPage /> },
        {
          element: <ProtectedRoute />,
          children: [{ path: '/account', element: <AccountPage /> }],
        },
      ],
      { initialEntries: ['/account'] },
    )

    render(
      <AuthContext.Provider
        value={{ user: null, session: null, loading: false, signOut: vi.fn() }}
      >
        <RouterProvider router={memoryRouter} />
      </AuthContext.Provider>,
    )

    expect(await screen.findByRole('heading', { name: 'Đăng nhập' }).catch(() => null)).toBeNull()
    expect(await screen.findByText('Chào mừng trở lại ScoreLive')).toBeInTheDocument()
  })
})
