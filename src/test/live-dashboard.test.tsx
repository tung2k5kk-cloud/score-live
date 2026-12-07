import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '@/features/auth/authContext'
import { HomePage } from '@/features/home/HomePage'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signOut: vi.fn(),
    },
  },
}))

function renderDashboard(initialEntry = '/') {
  const authValue: AuthContextValue = {
    user: null,
    session: null,
    loading: false,
    signOut: vi.fn(),
  }
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <HomePage />
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('Tầng B — Dashboard Tỷ số trực tiếp & Lịch thi đấu tương tác', () => {
  it('chọn một trận đấu khác ở thanh lịch thi đấu sẽ cập nhật Spotlight, Live Events và Stats Hub', async () => {
    const user = userEvent.setup()
    renderDashboard()

    // Mặc định hiển thị Manchester City vs Liverpool
    expect(screen.getByText('54%')).toBeInTheDocument()
    expect(screen.getByText('E. Haaland')).toBeInTheDocument()

    // Bấm vào card Vietnam vs Thailand
    const vnCard = screen.getByRole('button', { name: /Vietnam.*Thailand/i })
    await user.click(vnCard)

    expect(screen.getByText('51%')).toBeInTheDocument()
    expect(screen.getByText('Nguyễn Xuân Son')).toBeInTheDocument()
    expect(screen.getByText('Nguyễn Quang Hải')).toBeInTheDocument()
  })

  it('lọc trận đấu theo trạng thái (Đang đá / Sắp đá / Kết thúc) và tìm kiếm theo tên đội', async () => {
    const user = userEvent.setup()
    renderDashboard()

    await user.click(screen.getByRole('button', { name: 'Kết thúc' }))
    expect(screen.getByRole('button', { name: /Real Madrid.*Barcelona/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Manchester City.*Liverpool/i })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Tất cả' }))
    const searchInput = screen.getByLabelText('Tìm trận đấu')
    await user.type(searchInput, 'CAHN')
    expect(screen.getByRole('button', { name: /CAHN.*Hà Nội FC/i })).toBeInTheDocument()

    await user.clear(searchInput)
    await user.type(searchInput, 'KhongTonTai')
    expect(
      screen.getByText('Không tìm thấy trận đấu phù hợp với bộ lọc hiện tại.'),
    ).toBeInTheDocument()
  })

  it('mở rộng/thu gọn Top Tournaments và lọc theo giải đấu', async () => {
    const user = userEvent.setup()
    renderDashboard()

    expect(screen.queryByRole('button', { name: 'Serie A' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'View more' }))
    expect(screen.getByRole('button', { name: 'Serie A' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bundesliga' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Thu gọn' }))
    expect(screen.queryByRole('button', { name: 'Serie A' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'La Liga' }))
    expect(screen.getByRole('button', { name: /Real Madrid.*Barcelona/i })).toBeInTheDocument()
  })

  it('chuyển chế độ LEAGUE CENTER trên Header để xem bảng xếp hạng và bấm trận để quay lại INTERACTIVE', async () => {
    const user = userEvent.setup()
    renderDashboard()

    await user.click(screen.getByRole('button', { name: 'LEAGUE CENTER' }))
    expect(screen.getByText('Bảng xếp hạng')).toBeInTheDocument()
    expect(screen.queryByText('Match Momentum')).not.toBeInTheDocument()

    const matchRow = screen.getByRole('button', { name: /Vietnam vs Thailand/i })
    await user.click(matchRow)

    expect(screen.getByText('Match Momentum')).toBeInTheDocument()
    expect(screen.getByText('Nguyễn Xuân Son')).toBeInTheDocument()
  })
})
