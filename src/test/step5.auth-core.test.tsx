import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mockCreateClient = vi.fn(() => ({ auth: {} }))
const mockGetSession = vi.fn()
const mockOnAuthStateChange = vi.fn()
const mockSignOut = vi.fn()
const mockUnsubscribe = vi.fn()

vi.mock('@supabase/supabase-js', () => ({
  createClient: mockCreateClient,
}))

describe('Bước 5 — Supabase Client, AuthProvider, useAuth và ProtectedRoute', () => {
  beforeEach(() => {
    vi.resetModules()
    mockCreateClient.mockClear()
    mockGetSession.mockReset()
    mockOnAuthStateChange.mockReset()
    mockSignOut.mockReset()
    mockUnsubscribe.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.doUnmock('@/lib/supabase')
  })

  it('supabase.ts báo lỗi rõ ràng khi thiếu biến môi trường trong .env.local', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')

    await expect(import('@/lib/supabase')).rejects.toThrow(
      'Thiếu VITE_SUPABASE_URL hoặc VITE_SUPABASE_ANON_KEY trong .env.local',
    )
  })

  it('supabase.ts khởi tạo client đúng với VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://demo.supabase.co')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-demo-key')

    await import('@/lib/supabase')
    expect(mockCreateClient).toHaveBeenCalledWith('https://demo.supabase.co', 'anon-demo-key')
  })

  it('useAuth báo lỗi nếu dùng bên ngoài <AuthProvider>', async () => {
    vi.doMock('@/lib/supabase', () => ({
      supabase: {
        auth: {
          getSession: mockGetSession,
          onAuthStateChange: mockOnAuthStateChange,
          signOut: mockSignOut,
        },
      },
    }))
    const { useAuth } = await import('@/features/auth/useAuth')

    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth phải được dùng bên trong <AuthProvider>',
    )
  })

  it('AuthProvider lấy session ban đầu, lắng nghe thay đổi và gọi signOut', async () => {
    let authCallback: ((event: string, session: unknown) => void) | undefined
    const fakeUser = { id: 'u1', email: 'fan@scorelive.vn' }
    const fakeSession = { user: fakeUser, access_token: 'tok' }

    mockGetSession.mockResolvedValue({ data: { session: fakeSession } })
    mockOnAuthStateChange.mockImplementation((cb) => {
      authCallback = cb
      return { data: { subscription: { unsubscribe: mockUnsubscribe } } }
    })
    mockSignOut.mockResolvedValue({ error: null })

    vi.doMock('@/lib/supabase', () => ({
      supabase: {
        auth: {
          getSession: mockGetSession,
          onAuthStateChange: mockOnAuthStateChange,
          signOut: mockSignOut,
        },
      },
    }))

    const { AuthProvider } = await import('@/features/auth/AuthProvider')
    const { useAuth } = await import('@/features/auth/useAuth')

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    )
    const { result, unmount } = renderHook(() => useAuth(), { wrapper })

    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toEqual(fakeUser)

    await result.current.signOut()
    expect(mockSignOut).toHaveBeenCalledTimes(1)

    act(() => {
      authCallback?.('SIGNED_OUT', null)
    })
    expect(result.current.user).toBeNull()

    unmount()
    expect(mockUnsubscribe).toHaveBeenCalledTimes(1)
  })

  it('ProtectedRoute hiển thị đang tải, chặn khách về /login và cho phép user đã đăng nhập', async () => {
    const { AuthContext } = await import('@/features/auth/authContext')
    const { ProtectedRoute } = await import('@/features/auth/ProtectedRoute')

    const renderProtected = (value: {
      user: unknown
      session: unknown
      loading: boolean
    }) =>
      render(
        <AuthContext.Provider value={{ ...value, signOut: vi.fn() } as never}>
          <MemoryRouter initialEntries={['/account']}>
            <Routes>
              <Route element={<ProtectedRoute />}>
                <Route path="/account" element={<div>Trang tài khoản</div>} />
              </Route>
              <Route path="/login" element={<div>Trang đăng nhập</div>} />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>,
      )

    // 1. Trạng thái đang tải
    const view1 = renderProtected({ user: null, session: null, loading: true })
    expect(screen.getByText('Đang tải...')).toBeInTheDocument()
    view1.unmount()

    // 2. Chưa đăng nhập -> chuyển sang /login
    const view2 = renderProtected({ user: null, session: null, loading: false })
    expect(screen.getByText('Trang đăng nhập')).toBeInTheDocument()
    view2.unmount()

    // 3. Đã đăng nhập -> hiển thị trang được bảo vệ
    const view3 = renderProtected({
      user: { id: 'u1' },
      session: {},
      loading: false,
    })
    expect(screen.getByText('Trang tài khoản')).toBeInTheDocument()
    view3.unmount()
  })
})
