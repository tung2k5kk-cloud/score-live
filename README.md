# ScoreLive

Ứng dụng theo dõi tỷ số bóng đá trực tiếp, thống kê trận đấu, bình luận người hâm mộ và xác thực người dùng bằng Supabase.

## Công nghệ sử dụng

- **Frontend:** Vite, React 19, TypeScript, Tailwind CSS v4, `shadcn/ui`, React Router, `react-hook-form`, `zod`, `sonner`
- **Backend / Auth:** Supabase Auth + PostgreSQL (Row Level Security)
- **Kiểm thử:** Vitest + React Testing Library

## Cài đặt & chạy cục bộ

1. Cài đặt dependencies:
   ```bash
   npm install
   ```
2. Tạo file `.env.local` từ `.env.example` và điền thông tin project Supabase:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_or_publishable_key
   ```
3. Chạy các file SQL trong `supabase/migrations/` theo thứ tự trên Supabase **SQL Editor**:
   - `supabase/migrations/001_profiles.sql`
   - `supabase/migrations/002_match_comments_notifications.sql`
4. Chạy dev server:
   ```bash
   npm run dev
   ```

## Lệnh kiểm tra

```bash
npm test      # Chạy toàn bộ unit/integration test
npm run lint  # Kiểm tra ESLint
npm run build # Kiểm tra TypeScript và build production
```

## Checklist trước khi deploy (Vercel)

- [ ] Khai báo `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` trong **Vercel → Project Settings → Environment Variables**
- [ ] Thêm domain Vercel vào **Supabase → Authentication → URL Configuration** (`Site URL` & `Redirect URLs`)
- [ ] Đảm bảo có file `vercel.json` rewrite SPA để không bị 404 khi tải lại các route con
- [ ] Cấu hình **Custom SMTP** trên Supabase nếu mở cho nhiều người dùng đăng ký
- [ ] Kiểm tra lại toàn bộ các trang `/register`, `/login`, `/forgot-password`, `/reset-password`, `/account`, `/terms`, `/privacy` trên bản production
