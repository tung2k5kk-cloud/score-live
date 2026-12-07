import { LegalShell } from '../components/LegalShell'

export function PrivacyPage() {
  return (
    <LegalShell title="Chính sách riêng tư ScoreLive" updatedAt="07/12/2026">
      <section className="space-y-1.5">
        <h2 className="text-base font-semibold text-white">1. Dữ liệu chúng tôi thu thập</h2>
        <p className="text-slate-300">
          Khi đăng ký tài khoản, ScoreLive lưu trữ địa chỉ email (qua Supabase Auth), tên hiển
          thị (<code className="text-sky-300">username</code>) và các bình luận bạn đăng trên hệ
          thống.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-base font-semibold text-white">2. Mục đích sử dụng dữ liệu</h2>
        <p className="text-slate-300">
          Email chỉ dùng để xác minh tài khoản, đăng nhập và khôi phục mật khẩu. Tên hiển thị
          được công khai bên cạnh bình luận của bạn để người dùng khác nhận biết.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-base font-semibold text-white">3. Bảo mật &amp; Kiểm soát truy cập</h2>
        <p className="text-slate-300">
          Mật khẩu được mã hóa và quản lý bởi Supabase Auth. Dữ liệu bảng hồ sơ, bình luận và
          thông báo đều áp dụng Row Level Security (RLS) để đảm bảo chỉ chủ tài khoản mới có
          quyền chỉnh sửa thông tin của chính mình.
        </p>
      </section>

      <section className="space-y-1.5">
        <h2 className="text-base font-semibold text-white">4. Quyền của người dùng</h2>
        <p className="text-slate-300">
          Bạn có thể cập nhật tên hiển thị hoặc đổi mật khẩu bất kỳ lúc nào tại trang{' '}
          <code className="text-sky-300">/account</code>, và có thể tự xóa các bình luận đã đăng.
        </p>
      </section>
    </LegalShell>
  )
}
