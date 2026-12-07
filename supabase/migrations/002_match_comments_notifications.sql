-- Tầng C: Bảng bình luận theo trận (match_comments) và thông báo (notifications) với RLS đầy đủ

-- Hàm kiểm tra tài khoản hiện tại đã xác minh email chưa (dùng cho RLS insert bình luận)
create or replace function public.is_email_confirmed()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from auth.users
    where id = auth.uid()
      and email_confirmed_at is not null
  );
$$;

-- 1. Bảng bình luận theo trận đấu (khóa ngoại trỏ về public.profiles)
create table public.match_comments (
  id         uuid primary key default gen_random_uuid(),
  match_id   text not null,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  content    text not null
             check (char_length(trim(content)) between 1 and 500),
  created_at timestamptz not null default now()
);

create index idx_match_comments_match_created
  on public.match_comments (match_id, created_at desc);

alter table public.match_comments enable row level security;

create policy "match_comments_select_all"
  on public.match_comments for select
  using (true);

create policy "match_comments_insert_verified"
  on public.match_comments for insert
  with check (auth.uid() = user_id and public.is_email_confirmed());

create policy "match_comments_delete_own_or_staff"
  on public.match_comments for delete
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role in ('mod', 'admin')
    )
  );

-- 2. Bảng thông báo người dùng
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  title      text not null,
  body       text not null,
  match_id   text,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_notifications_user_created
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy "notifications_select_own"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "notifications_update_own"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Chỉ cho phép người dùng đánh dấu đã đọc, không cho sửa nội dung thông báo
revoke update on public.notifications from authenticated, anon;
grant  update (is_read) on public.notifications to authenticated;
