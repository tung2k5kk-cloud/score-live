-- Bước 4: Tạo bảng profiles, bật RLS, policy, giới hạn cột update và trigger tự tạo profile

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
