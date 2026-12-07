import { LegalShell } from '../components/LegalShell'

export function TermsPage() {
  return (
    <LegalShell title="Điều khoản sử dụng ScoreLive" updatedAt="07/12/2026">
      <section className="space-y-1.5">
        <h2 className="text-base font-semibold text-white">1. Phạm vi dịch vụ</h2>
        <p className="text-slate-300">
          ScoreLive cung cấp thông tin tỷ số bóng đá trực tiếp, lịch thi đấu, thống kê trận đấu
          và khu vực bình luận tương tác dành cho người hâm mộ.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-base font-semibold text-white">2. Tài khoản &amp; Xác minh email</h2>
        <p className="text-slate-300">
          Người dùng cần đăng ký bằng email hợp lệ và hoàn tất xác minh email trước khi gửi bình
          luận. Bạn chịu trách nhiệm bảo mật mật khẩu và mọi hoạt động phát sinh từ tài khoản
          của mình.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-base font-semibold text-white">3. Quy tắc bình luận văn minh</h2>
        <p className="text-slate-300">
          Không đăng nội dung spam, quảng cáo, kích động thù ghét, xúc phạm cá nhân hoặc vi phạm
          pháp luật. Điều hành viên (<code className="text-sky-300">mod</code> /{' '}
          <code className="text-sky-300">admin</code>) có quyền xóa bình luận vi phạm mà không
          cần báo trước.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-base font-semibold text-white">4. Cập nhật điều khoản</h2>
        <p className="text-slate-300">
          ScoreLive có thể cập nhật nội dung điều khoản theo từng giai đoạn phát triển sản phẩm.
          Việc tiếp tục sử dụng dịch vụ đồng nghĩa bạn chấp nhận phiên bản điều khoản hiện hành.
        </p>
      </section>
    </LegalShell>
  )
}
