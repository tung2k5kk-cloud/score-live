# QUY TRÌNH XÂY DỰNG XÁC THỰC NGƯỜI DÙNG (Tầng A)

Đăng ký · Đăng nhập · Quên mật khẩu · Đặt lại mật khẩu · Hồ sơ người dùng

**Stack:** Vite + React + TypeScript + Tailwind + shadcn/ui · React Router · react-hook-form + zod · Supabase Auth + PostgreSQL

**Cách dùng file này:** làm tuần tự từ Bước 0 đến Bước 10. Mỗi bước có (1) việc cần làm, (2) prompt gợi ý cho agent trong IDE, (3) tiêu chí hoàn thành. Xong mỗi bước thì chạy thử và `git commit`.

---

## BƯỚC 0. Phạm vi và quyết định thiết kế

| Hạng mục | Quyết định |
|---|---|
| Phương thức đăng nhập | Email + mật khẩu (bắt buộc), Google OAuth (tùy chọn, Bước 9) |
| Xác minh email | **Bật** (chống tài khoản rác, cần trước khi cho bình luận) |
| Quên mật khẩu | Gửi link đặt lại qua email, link có thời hạn |
| Phiên đăng nhập | Supabase tự lưu và tự refresh token |
| Hồ sơ | Bảng `profiles` tự tạo khi đăng ký (trigger) |
| Vai trò | `user`, `mod`, `admin` (chỉ đổi được bằng SQL/service role) |

Các trang cần làm:

| Route | Công khai? | Chức năng |
|---|---|---|
| `/register` | Có | Đăng ký |
| `/login` | Có | Đăng nhập |
| `/forgot-password` | Có | Nhập email để nhận link đặt lại |
| `/reset-password` | Qua link email | Nhập mật khẩu mới |
| `/account` | Cần đăng nhập | Xem/sửa hồ sơ, đổi mật khẩu |

---

## BƯỚC 1. Chuẩn bị môi trường

1. Cài **Node.js LTS** và **Git**.
2. Tạo tài khoản **Supabase** (supabase.com) và **GitHub**.
3. Tạo repo GitHub rỗng, clone về máy.

**Hoàn thành khi:** chạy được `node -v`, `git -v`, và có thư mục dự án mở trong IDE.

---

## BƯỚC 1.5. Khởi tạo dự án

```bash
npm create vite@latest livescore-web -- --template react-ts
cd livescore-web
npm install
npm install @supabase/supabase-js react-router-dom react-hook-form zod @hookform/resolvers @tanstack/react-query
npm install -D tailwindcss @tailwindcss/vite
```

Sau đó cài shadcn/ui theo hướng dẫn mới nhất tại ui.shadcn.com (chạy `npx shadcn@latest init`) rồi thêm component:

```bash
npx shadcn@latest add button input label card form sonner
```

Tạo `.gitignore` có dòng `.env*` (trừ `.env.example`).

**Prompt gợi ý cho agent:**
> Đọc README và package.json. Cấu hình alias `@` trỏ vào `src`, bật Tailwind, dựng layout có Header (logo, nút Đăng nhập/Đăng ký), vùng nội dung và Footer. Chưa làm logic xác thực.

**Hoàn thành khi:** `npm run dev` chạy được, thấy layout trống trên trình duyệt.

---

## BƯỚC 2. Tạo project Supabase

1. Vào Supabase Dashboard → **New project**. Đặt tên, chọn region gần Việt Nam (Singapore), lưu lại **Database password**.
2. Vào **Project Settings → API**, lấy:
   - `Project URL`
   - `anon public key` (khóa công khai, được phép để ở frontend)
   - **Tuyệt đối không** dùng `service_role key` ở frontend.
3. Tạo file `.env.local`:

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

4. Tạo `.env.example` (không chứa giá trị thật) để commit lên git.

**Hoàn thành khi:** có 2 biến môi trường, `.env.local` không bị git theo dõi (`git status` không hiện nó).

---

## BƯỚC 3. Cấu hình Authentication trên Supabase

Vào **Authentication** trong Dashboard:

### 3.1. URL Configuration
- **Site URL:** `http://localhost:5173` (khi deploy đổi thành domain thật)
- **Redirect URLs** (thêm cả hai):
  - `http://localhost:5173/**`
  - `https://ten-mien-cua-ban.vercel.app/**` (thêm sau khi deploy)

> Sai bước này là nguyên nhân số 1 khiến link xác minh email và link đặt lại mật khẩu không hoạt động.

### 3.2. Providers → Email
- Bật **Enable Email provider**
- Bật **Confirm email**
- Độ dài mật khẩu tối thiểu: đặt **8** (hoặc cao hơn nếu giao diện cho phép)

### 3.3. Email templates (tùy chọn nhưng nên làm)
Sửa nội dung email "Confirm signup" và "Reset password" sang tiếng Việt. **Giữ nguyên biến** `{{ .ConfirmationURL }}` trong template.

### 3.4. Giới hạn gửi email (quan trọng)
Dịch vụ email mặc định của Supabase **giới hạn rất thấp số email gửi mỗi giờ** và chỉ phù hợp để thử nghiệm. Khi test nhiều lần bạn sẽ gặp lỗi "email rate limit exceeded". Cách xử lý:
- Giai đoạn dev: tạo ít tài khoản test, dùng alias email (`ten+1@gmail.com`, `ten+2@gmail.com`) và đợi giữa các lần thử.
- Trước khi mở cho người khác dùng: cấu hình **Custom SMTP** (Authentication → SMTP Settings) với Resend, Brevo hoặc SendGrid (đều có gói miễn phí).

Kiểm tra lại mục này trong tài liệu Supabase hiện hành vì hạn mức có thể thay đổi.

**Hoàn thành khi:** Site URL và Redirect URLs đã lưu, Email provider bật, Confirm email bật.

---

## BƯỚC 4. Tạo bảng `profiles`, trigger và RLS

Vào **SQL Editor**, chạy toàn bộ đoạn sau:

```sql
-- 1. Bảng hồ sơ
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text unique not null
              check (char_length(username) between 3 and 20
                     and username ~ '^[a-zA-Z0-9_]+$'),
  avatar_url  text,
  role        text not null default 'user'
              check (role in ('user', 'mod', 'admin')),
  created_at  timestamptz not null default now()
);

-- 2. Bật RLS
alter table public.profiles enable row level security;

-- 3. Ai cũng đọc được hồ sơ công khai (để hiện tên dưới bình luận)
create policy "profiles_select_all"
  on public.profiles for select
  using (true);

-- 4. Chỉ chủ tài khoản được sửa hồ sơ của mình
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 5. CHẶN người dùng tự nâng quyền: chỉ cho sửa 2 cột này
revoke update on public.profiles from authenticated, anon;
grant  update (username, avatar_url) on public.profiles to authenticated;

-- 6. Tự tạo profile khi có user mới
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  desired text := nullif(trim(new.raw_user_meta_data->>'username'), '');
begin
  begin
    insert into public.profiles (id, username)
    values (new.id, coalesce(desired, 'user_' || substr(new.id::text, 1, 8)));
  exception when unique_violation or check_violation then
    -- username trùng hoặc không hợp lệ: dùng tên dự phòng để KHÔNG làm hỏng đăng ký
    insert into public.profiles (id, username)
    values (new.id, 'user_' || substr(new.id::text, 1, 8));
  end;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

**Vì sao có bước 5:** nếu không thu hồi quyền, một người dùng có thể gọi API tự đặt `role = 'admin'` cho chính mình (RLS chỉ kiểm tra "đúng chủ", không kiểm tra cột nào được sửa).

**Cách cấp quyền admin cho bản thân** (chạy trong SQL Editor, chạy bằng quyền cao nên không bị chặn):

```sql
update public.profiles set role = 'admin' where username = 'ten_cua_ban';
```

**Hoàn thành khi:** vào Table Editor thấy bảng `profiles` có biểu tượng RLS đang bật.

---

## BƯỚC 5. Kết nối Supabase vào React

### 5.1. Cấu trúc thư mục

```
src/
├─ lib/
│  └─ supabase.ts
├─ features/
│  └─ auth/
│     ├─ AuthProvider.tsx
│     ├─ useAuth.ts
│     ├─ ProtectedRoute.tsx
│     ├─ schemas.ts
│     └─ pages/
│        ├─ RegisterPage.tsx
│        ├─ LoginPage.tsx
│        ├─ ForgotPasswordPage.tsx
│        ├─ ResetPasswordPage.tsx
│        └─ AccountPage.tsx
├─ app/
│  └─ router.tsx
└─ main.tsx
```

### 5.2. `src/lib/supabase.ts`

```ts
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error('Thiếu VITE_SUPABASE_URL hoặc VITE_SUPABASE_ANON_KEY trong .env.local')
}

export const supabase = createClient(url, anonKey)
```

### 5.3. `src/features/auth/AuthProvider.tsx`

```tsx
import { createContext, useEffect, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

type AuthContextValue = {
  user: User | null
  session: Session | null
  loading: boolean
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  const value: AuthContextValue = {
    user: session?.user ?? null,
    session,
    loading,
    signOut: async () => {
      await supabase.auth.signOut()
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
```

### 5.4. `src/features/auth/useAuth.ts`

```ts
import { useContext } from 'react'
import { AuthContext } from './AuthProvider'

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth phải được dùng bên trong <AuthProvider>')
  return ctx
}
```

### 5.5. `src/features/auth/ProtectedRoute.tsx`

```tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="p-8 text-center">Đang tải...</div>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return <Outlet />
}
```

**Hoàn thành khi:** bọc `<AuthProvider>` quanh app, mở trang không lỗi, console không báo thiếu biến môi trường.

---

## BƯỚC 6. Schema kiểm tra dữ liệu (zod)

`src/features/auth/schemas.ts`

```ts
import { z } from 'zod'

const password = z
  .string()
  .min(8, 'Mật khẩu tối thiểu 8 ký tự')
  .regex(/[A-Za-z]/, 'Cần có ít nhất 1 chữ cái')
  .regex(/[0-9]/, 'Cần có ít nhất 1 chữ số')

export const registerSchema = z
  .object({
    username: z
      .string()
      .min(3, 'Tên hiển thị tối thiểu 3 ký tự')
      .max(20, 'Tên hiển thị tối đa 20 ký tự')
      .regex(/^[a-zA-Z0-9_]+$/, 'Chỉ dùng chữ không dấu, số và dấu gạch dưới'),
    email: z.string().email('Email không hợp lệ'),
    password,
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, { errorMap: () => ({ message: 'Bạn cần đồng ý điều khoản' }) }),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu nhập lại không khớp',
  })

export const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})

export const forgotSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
})

export const resetSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu nhập lại không khớp',
  })
```

> Kiểm tra ở client chỉ để UX tốt. Bảo mật thật nằm ở Supabase (độ dài mật khẩu ở Bước 3, `check` constraint ở Bước 4).

---

## BƯỚC 7. Bốn trang xác thực

### 7.1. Đăng ký (`RegisterPage.tsx`) — logic cốt lõi

```ts
const onSubmit = async (values: RegisterValues) => {
  const { error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: {
      data: { username: values.username },          // trigger đọc giá trị này
      emailRedirectTo: `${window.location.origin}/login`,
    },
  })

  if (error) {
    toast.error(mapAuthError(error.message))
    return
  }
  // Luôn hiện cùng một thông báo, dù email đã tồn tại hay chưa
  setSubmitted(true)
}
```

UI sau khi gửi: *"Chúng tôi đã gửi email xác minh tới {email}. Hãy kiểm tra hộp thư (cả mục Spam) và bấm vào liên kết để kích hoạt tài khoản."* kèm nút "Gửi lại email" (dùng `supabase.auth.resend({ type: 'signup', email })`, có đếm ngược 60 giây).

### 7.2. Đăng nhập (`LoginPage.tsx`) — logic cốt lõi

```ts
const onSubmit = async (values: LoginValues) => {
  const { error } = await supabase.auth.signInWithPassword(values)
  if (error) {
    toast.error(mapAuthError(error.message))
    return
  }
  navigate(location.state?.from?.pathname ?? '/', { replace: true })
}
```

Giao diện cần có: ô email, ô mật khẩu có nút hiện/ẩn, link "Quên mật khẩu?", link sang "Đăng ký", nút bị vô hiệu hóa khi đang gửi.

### 7.3. Quên mật khẩu (`ForgotPasswordPage.tsx`) — logic cốt lõi

```ts
const onSubmit = async ({ email }: ForgotValues) => {
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  // KHÔNG tiết lộ email có tồn tại hay không
  setSubmitted(true)
}
```

Thông báo luôn là: *"Nếu email này đã đăng ký, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu trong ít phút."*

### 7.4. Đặt lại mật khẩu (`ResetPasswordPage.tsx`) — logic cốt lõi

Khi người dùng bấm link trong email, Supabase đọc token trên URL và tạo phiên tạm thời (sự kiện `PASSWORD_RECOVERY`).

```ts
const [ready, setReady] = useState(false)

useEffect(() => {
  const { data: sub } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'PASSWORD_RECOVERY') setReady(true)
  })
  // Trường hợp phiên đã được thiết lập trước khi component mount
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) setReady(true)
  })
  return () => sub.subscription.unsubscribe()
}, [])

const onSubmit = async ({ password }: ResetValues) => {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    toast.error(mapAuthError(error.message))
    return
  }
  toast.success('Đổi mật khẩu thành công')
  navigate('/', { replace: true })
}
```

- Nếu `ready === false` sau vài giây: hiện "Liên kết không hợp lệ hoặc đã hết hạn" kèm nút về `/forgot-password`.
- Sau khi đổi xong, có thể gọi `supabase.auth.signOut({ scope: 'others' })` để đăng xuất các thiết bị khác.

### 7.5. Hàm dịch lỗi sang tiếng Việt (`mapAuthError`)

```ts
export function mapAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'Email hoặc mật khẩu không đúng'
  if (m.includes('email not confirmed')) return 'Bạn chưa xác minh email. Hãy kiểm tra hộp thư'
  if (m.includes('rate limit') || m.includes('too many')) return 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút'
  if (m.includes('password should be')) return 'Mật khẩu chưa đủ mạnh'
  if (m.includes('same password')) return 'Mật khẩu mới phải khác mật khẩu cũ'
  return 'Đã có lỗi xảy ra, vui lòng thử lại'
}
```

**Prompt gợi ý cho agent (làm từng trang một):**
> Dựa trên file AUTH_WORKFLOW.md Bước 7.1, hãy tạo RegisterPage dùng react-hook-form + zod + shadcn/ui. Không đổi logic gọi Supabase đã cho. Hiển thị lỗi từng ô, nút loading, và màn hình "đã gửi email xác minh" có nút gửi lại với đếm ngược 60 giây.

**Hoàn thành khi:** mỗi trang chạy đúng ở mức giao diện và gọi được Supabase (xem checklist Bước 8).

---

## BƯỚC 8. Router, header và trang tài khoản

### 8.1. Router (`src/app/router.tsx`)

```tsx
import { createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/ProtectedRoute'
// ...import các trang

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    element: <ProtectedRoute />,
    children: [{ path: '/account', element: <AccountPage /> }],
  },
])
```

> Khi deploy lên Vercel, thêm file `vercel.json` để các route con không bị 404 khi tải lại trang:
> `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }`

### 8.2. Header
- Chưa đăng nhập: nút **Đăng nhập** và **Đăng ký**
- Đã đăng nhập: avatar/tên + menu (Tài khoản, Đăng xuất)

### 8.3. Trang `/account`
- Đọc hồ sơ: `supabase.from('profiles').select('*').eq('id', user.id).single()`
- Cho sửa `username` (xử lý lỗi trùng tên: mã lỗi `23505`)
- Form đổi mật khẩu bằng `supabase.auth.updateUser({ password })`

**Hoàn thành khi:** đăng nhập xong header đổi trạng thái, tải lại trang vẫn giữ đăng nhập, `/account` bị chặn khi chưa đăng nhập.

---

## BƯỚC 9. (Tùy chọn) Đăng nhập bằng Google

1. Google Cloud Console → tạo project → **APIs & Services → Credentials → Create OAuth client ID** (loại Web application).
2. **Authorized redirect URI:** lấy từ Supabase Dashboard → Authentication → Providers → Google (dạng `https://xxxx.supabase.co/auth/v1/callback`).
3. Dán **Client ID** và **Client Secret** vào Supabase, bật Google provider.
4. Code:

```ts
await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: `${window.location.origin}/` },
})
```

5. Lưu ý: người dùng Google không có `username` trong metadata, trigger Bước 4 sẽ tự đặt tên dự phòng `user_xxxxxxxx`. Nên thêm bước "Chọn tên hiển thị" ở lần đăng nhập đầu tiên.

---

## BƯỚC 10. Kiểm thử thủ công (bắt buộc trước khi sang tính năng tiếp theo)

### Đăng ký
- [ ] Đăng ký email hợp lệ → nhận email xác minh
- [ ] Bấm link trong email → xác minh thành công
- [ ] Đăng nhập trước khi xác minh → báo "chưa xác minh email"
- [ ] Mật khẩu yếu (dưới 8 ký tự, thiếu số) → báo lỗi ngay ở form
- [ ] Mật khẩu nhập lại không khớp → báo lỗi
- [ ] Username có dấu cách hoặc ký tự đặc biệt → báo lỗi
- [ ] Đăng ký lại bằng email đã tồn tại → không lộ việc email đã tồn tại
- [ ] Sau đăng ký, bảng `profiles` có dòng mới đúng username

### Đăng nhập
- [ ] Đúng thông tin → vào được, tải lại trang vẫn còn đăng nhập
- [ ] Sai mật khẩu → thông báo chung, không nói rõ sai email hay sai mật khẩu
- [ ] Đăng xuất → về trạng thái khách
- [ ] Vào `/account` khi chưa đăng nhập → chuyển sang `/login`, đăng nhập xong quay lại `/account`

### Quên mật khẩu
- [ ] Nhập email tồn tại → nhận email
- [ ] Nhập email không tồn tại → thông báo giống hệt, không báo lỗi
- [ ] Bấm link → vào `/reset-password`, đổi được mật khẩu
- [ ] Dùng link lần 2 hoặc link hết hạn → báo "liên kết không hợp lệ"
- [ ] Đăng nhập bằng mật khẩu mới thành công, mật khẩu cũ không còn dùng được

### Bảo mật (rất quan trọng, kiểm tra bằng tay)
- [ ] Mở DevTools Console, thử `supabase.from('profiles').update({ role: 'admin' })` bằng tài khoản thường → **phải bị từ chối**
- [ ] Thử sửa hồ sơ của người khác → **không có dòng nào bị thay đổi**
- [ ] Tìm trong code và git: không có `service_role` key nào
- [ ] `git log -p | grep -i "eyJ"` không thấy khóa thật bị commit nhầm

---

## BƯỚC 11. Checklist trước khi deploy

- [ ] Thêm domain Vercel vào **Site URL** và **Redirect URLs** (Bước 3.1)
- [ ] Khai báo 2 biến `VITE_SUPABASE_*` trong Vercel → Project Settings → Environment Variables
- [ ] Có `vercel.json` rewrite (Bước 8.1)
- [ ] Đã cấu hình Custom SMTP nếu mở cho người khác dùng (Bước 3.4)
- [ ] Có trang Điều khoản và Chính sách riêng tư (form đăng ký đang link tới)
- [ ] Đã thử lại toàn bộ Bước 10 trên bản production

---

## PHỤ LỤC A. Các lỗi thường gặp

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Link trong email dẫn về localhost hoặc trang lỗi | Sai Site URL / Redirect URL | Sửa Bước 3.1 |
| `email rate limit exceeded` | Vượt giới hạn email mặc định | Chờ, dùng alias email, hoặc cấu hình SMTP riêng |
| Đăng ký xong nhưng không có dòng trong `profiles` | Trigger lỗi hoặc chưa tạo | Xem Logs → Postgres, chạy lại SQL Bước 4 |
| Lỗi `new row violates row-level security` | Thiếu policy hoặc user chưa đăng nhập | Kiểm tra policy và `auth.uid()` |
| Reset password: trang không nhận ra phiên | Component mount sau khi sự kiện đã bắn | Dùng thêm `getSession()` như Bước 7.4 |
| Tải lại `/reset-password` trên Vercel bị 404 | Thiếu rewrite | Thêm `vercel.json` |
| Đăng nhập báo "Email not confirmed" | Chưa bấm link xác minh | Gửi lại email xác minh |

## PHỤ LỤC B. File `AGENTS.md` / rules cho agent (phần liên quan xác thực)

```md
## Quy tắc bắt buộc
- Không bao giờ dùng hoặc nhắc tới `service_role` key trong code frontend.
- Mọi bảng trong schema `public` phải bật RLS và có policy rõ ràng.
- Không hiển thị thông báo lộ việc email có tồn tại hay không (đăng ký, quên mật khẩu).
- Mọi form dùng react-hook-form + zod, không tự viết validate rời rạc.
- Không đổi logic gọi Supabase Auth đã ghi trong AUTH_WORKFLOW.md nếu chưa hỏi.
- Thông báo lỗi cho người dùng bằng tiếng Việt qua hàm `mapAuthError`.
- Sau mỗi tính năng: chạy `npm run lint` và `npm run build` trước khi báo hoàn thành.
```

## PHỤ LỤC C. Thứ tự commit gợi ý

1. `chore: init vite react ts tailwind shadcn`
2. `feat(db): profiles table, trigger, rls`
3. `feat(auth): supabase client and AuthProvider`
4. `feat(auth): register page`
5. `feat(auth): login page and protected route`
6. `feat(auth): forgot and reset password`
7. `feat(auth): account page`
8. `test(auth): manual checklist passed`

---

## KẾT QUẢ SAU KHI HOÀN THÀNH

Người dùng đăng ký được bằng email có xác minh, đăng nhập và giữ phiên, quên và đặt lại mật khẩu an toàn, có hồ sơ riêng và không thể tự nâng quyền. Đây là nền tảng để làm tiếp **bình luận theo trận** (dùng `profiles.id` làm khóa ngoại) và **thông báo**.
