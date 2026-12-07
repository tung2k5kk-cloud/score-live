import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Header } from '@/components/layout/Header'
import { AdminMatchesPage } from '@/features/admin/pages/AdminMatchesPage'
import { AuthContext, type AuthContextValue } from '@/features/auth/authContext'
import { StaffRoute } from '@/features/auth/StaffRoute'
import { useLiveDashboard } from '@/features/matches/useLiveDashboard'

const { mockSupabase, mockToast } = vi.hoisted(() => ({
  mockSupabase: {
    from: vi.fn(),
    channel: vi.fn(),
    removeChannel: vi.fn(),
  },
  mockToast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock('@/lib/supabase', () => ({ supabase: mockSupabase }))
vi.mock('sonner', () => ({ toast: mockToast }))

function mockStaffAndMatches(options: {
  role: 'user' | 'mod' | 'admin'
  onMatchUpdate?: (payload: unknown) => void
}) {
  const profileSingle = vi.fn().mockResolvedValue({ data: { role: options.role }, error: null })
  const profileEq = vi.fn(() => ({ single: profileSingle }))
  const profileSelect = vi.fn(() => ({ eq: profileEq }))

  const matchesSelect = vi.fn().mockResolvedValue({ data: [], error: null })
  const matchesUpdateEq = vi.fn().mockResolvedValue({ error: null })
  const matchesUpdate = vi.fn((payload: unknown) => {
    options.onMatchUpdate?.(payload)
    return { eq: matchesUpdateEq }
  })

  mockSupabase.from.mockImplementation((table: string) => {
    if (table === 'profiles') return { select: profileSelect }
    if (table === 'matches') return { select: matchesSelect, update: matchesUpdate }
    return {}
  })

  const channelObj = {
    on: vi.fn().mockReturnThis(),
    subscribe: vi.fn().mockReturnThis(),
  }
  mockSupabase.channel.mockReturnValue(channelObj)
  return { matchesUpdate, matchesUpdateEq, channelObj }
}

describe('Tầng D — Realtime Matches & Trang Quản trị (/admin)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('StaffRoute chặn tài khoản user thường và cho phép admin truy cập /admin', async () => {
    mockStaffAndMatches({ role: 'user' })
    const userAuth: AuthContextValue = {
      user: { id: 'u1', email: 'fan@scorelive.vn' } as never,
      session: {} as never,
      loading: false,
      signOut: vi.fn(),
    }

    const view1 = render(
      <AuthContext.Provider value={userAuth}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route element={<StaffRoute />}>
              <Route path="/admin" element={<div>Khu vực Admin</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(await screen.findByText('Không có quyền truy cập')).toBeInTheDocument()
    view1.unmount()

    mockStaffAndMatches({ role: 'admin' })
    render(
      <AuthContext.Provider value={userAuth}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route element={<StaffRoute />}>
              <Route path="/admin" element={<div>Khu vực Admin</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(await screen.findByText('Khu vực Admin')).toBeInTheDocument()
  })

  it('Header hiển thị nút Quản trị cho tài khoản admin/mod và ẩn với user thường', async () => {
    mockStaffAndMatches({ role: 'admin' })
    render(
      <AuthContext.Provider
        value={{
          user: { id: 'u-admin', email: 'admin@scorelive.vn', user_metadata: {} } as never,
          session: {} as never,
          loading: false,
          signOut: vi.fn(),
        }}
      >
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(await screen.findByRole('link', { name: /Quản trị/i })).toHaveAttribute('href', '/admin')
  })

  it('AdminMatchesPage cho phép admin cập nhật tỷ số và thêm sự kiện mới', async () => {
    const user = userEvent.setup()
    const { matchesUpdate, matchesUpdateEq } = mockStaffAndMatches({ role: 'admin' })

    render(
      <AuthContext.Provider
        value={{
          user: { id: 'u-admin', email: 'admin@scorelive.vn' } as never,
          session: {} as never,
          loading: false,
          signOut: vi.fn(),
        }}
      >
        <MemoryRouter>
          <AdminMatchesPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    const homeScoreInput = screen.getByLabelText(/Bàn thắng MCI/i)
    await user.clear(homeScoreInput)
    await user.type(homeScoreInput, '3')
    await user.click(screen.getByRole('button', { name: /Lưu tỷ số trận đấu/i }))

    await waitFor(() =>
      expect(matchesUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          home_score: 3,
          away_score: 2,
          status: 'live',
        }),
      ),
    )
    expect(matchesUpdateEq).toHaveBeenCalledWith('id', 'mci-liv')
    expect(mockToast.success).toHaveBeenCalledWith('Đã cập nhật tỷ số trận đấu')

    await user.type(screen.getByLabelText('Cầu thủ'), 'P. Foden')
    await user.click(screen.getByRole('button', { name: /Thêm sự kiện/i }))

    await waitFor(() => expect(matchesUpdate).toHaveBeenCalledTimes(2))
    expect(mockToast.success).toHaveBeenCalledWith('Đã thêm sự kiện mới')
  })

  it('useLiveDashboard đồng bộ cập nhật tỷ số theo Supabase Realtime', async () => {
    let realtimeHandler: ((payload: unknown) => void) | undefined
    const channelObj = {
      on: vi.fn((_type, _filter, cb) => {
        realtimeHandler = cb
        return channelObj
      }),
      subscribe: vi.fn().mockReturnThis(),
    }
    mockSupabase.channel.mockReturnValue(channelObj)
    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
    })

    const { result, unmount } = renderHook(() => useLiveDashboard())
    expect(result.current.activeMatch.home.score).toBe(2)

    act(() => {
      realtimeHandler?.({
        eventType: 'UPDATE',
        new: {
          id: 'mci-liv',
          tournament_id: 'premier-league',
          tournament_name: 'Premier League',
          status: 'live',
          minute_label: "Phút 89'",
          kickoff_label: 'Đang diễn ra',
          home_name: 'Manchester City',
          home_code: 'MCI',
          home_score: 3,
          home_h1: 1,
          home_h2: 2,
          home_possession: 55,
          away_name: 'Liverpool',
          away_code: 'LIV',
          away_score: 2,
          away_h1: 1,
          away_h2: 1,
          away_possession: 45,
          momentum: [10, 20],
          goal_chances: [],
          events: [],
          top_players: [],
        },
      })
    })

    expect(result.current.activeMatch.home.score).toBe(3)
    expect(result.current.activeMatch.minuteLabel).toBe("Phút 89'")

    unmount()
    expect(mockSupabase.removeChannel).toHaveBeenCalledWith(channelObj)
  })
})
