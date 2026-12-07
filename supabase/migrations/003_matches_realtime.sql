-- Tầng D: Bảng trận đấu (matches), phân quyền Admin/Mod, seed dữ liệu mẫu và bật Supabase Realtime

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'mod')
  );
$$;

create table public.matches (
  id              text primary key,
  tournament_id   text not null,
  tournament_name text not null,
  status          text not null check (status in ('live', 'upcoming', 'finished')),
  minute_label    text not null,
  kickoff_label   text not null,
  home_name       text not null,
  home_code       text not null,
  home_score      integer not null default 0 check (home_score >= 0),
  home_h1         integer not null default 0 check (home_h1 >= 0),
  home_h2         integer not null default 0 check (home_h2 >= 0),
  home_possession integer not null default 50 check (home_possession between 0 and 100),
  away_name       text not null,
  away_code       text not null,
  away_score      integer not null default 0 check (away_score >= 0),
  away_h1         integer not null default 0 check (away_h1 >= 0),
  away_h2         integer not null default 0 check (away_h2 >= 0),
  away_possession integer not null default 50 check (away_possession between 0 and 100),
  momentum        jsonb not null default '[]'::jsonb,
  goal_chances    jsonb not null default '[]'::jsonb,
  events          jsonb not null default '[]'::jsonb,
  top_players     jsonb not null default '[]'::jsonb,
  updated_at      timestamptz not null default now()
);

alter table public.matches enable row level security;

create policy "matches_select_all"
  on public.matches for select
  using (true);

create policy "matches_staff_insert"
  on public.matches for insert
  with check (public.is_staff());

create policy "matches_staff_update"
  on public.matches for update
  using (public.is_staff())
  with check (public.is_staff());

create policy "matches_staff_delete"
  on public.matches for delete
  using (public.is_staff());

-- Seed 5 trận đấu ban đầu
insert into public.matches (
  id, tournament_id, tournament_name, status, minute_label, kickoff_label,
  home_name, home_code, home_score, home_h1, home_h2, home_possession,
  away_name, away_code, away_score, away_h1, away_h2, away_possession,
  momentum, goal_chances, events, top_players
) values
(
  'mci-liv', 'premier-league', 'Premier League', 'live', 'Phút 65''', 'Đang diễn ra',
  'Manchester City', 'MCI', 2, 1, 1, 54,
  'Liverpool', 'LIV', 2, 1, 1, 46,
  '[10,35,-18,42,22,-30,48,15,-25,38]'::jsonb,
  '[{"label":"15''","value":45},{"label":"30''","value":70},{"label":"45''","value":55},{"label":"60''","value":82},{"label":"75''","value":64},{"label":"85''","value":90}]'::jsonb,
  '[{"id":"e1","minute":38,"type":"yellow_card","team":"away","player":"I. Konaté","detail":"Thẻ vàng · 38''"},{"id":"e2","minute":54,"type":"substitution","team":"home","player":"J. Doku ⇄ Savinho","detail":"Thay người · 54''"},{"id":"e3","minute":63,"type":"goal","team":"home","player":"E. Haaland","detail":"GOAL! · 63''"}]'::jsonb,
  '[{"name":"1. K. De Bruyne","rating":88},{"name":"2. M. Salah","rating":84},{"name":"3. E. Haaland","rating":79},{"name":"4. V. van Dijk","rating":75}]'::jsonb
),
(
  'vn-th', 'asean-championship', 'ASEAN Championship', 'live', 'Phút 78''', 'Đang diễn ra',
  'Vietnam', 'VN', 2, 1, 1, 51,
  'Thailand', 'TH', 1, 0, 1, 49,
  '[25,45,15,-20,32,48,-35,22,40,28]'::jsonb,
  '[{"label":"15''","value":52},{"label":"30''","value":78},{"label":"45''","value":60},{"label":"60''","value":72},{"label":"75''","value":88},{"label":"85''","value":76}]'::jsonb,
  '[{"id":"vn1","minute":24,"type":"goal","team":"home","player":"Nguyễn Xuân Son","detail":"GOAL! · 24''"},{"id":"vn2","minute":59,"type":"yellow_card","team":"away","player":"T. Bunmathan","detail":"Thẻ vàng · 59''"},{"id":"vn3","minute":74,"type":"goal","team":"home","player":"Nguyễn Quang Hải","detail":"GOAL! · 74''"}]'::jsonb,
  '[{"name":"1. Nguyễn Xuân Son","rating":91},{"name":"2. Nguyễn Quang Hải","rating":86},{"name":"3. Nguyễn Hoàng Đức","rating":82},{"name":"4. C. Songkrasin","rating":78}]'::jsonb
),
(
  'vn-br', 'intl-friendly', 'World Cup Qualifiers', 'upcoming', '20:00 · Hôm nay', '20:00 · Hôm nay',
  'Vietnam', 'VN', 0, 0, 0, 50,
  'Brazil', 'BR', 0, 0, 0, 50,
  '[0,0,0,0,0,0,0,0,0,0]'::jsonb,
  '[{"label":"15''","value":20},{"label":"30''","value":20},{"label":"45''","value":20},{"label":"60''","value":20},{"label":"75''","value":20},{"label":"85''","value":20}]'::jsonb,
  '[{"id":"br1","minute":0,"type":"substitution","team":"home","player":"Đội hình dự kiến đã công bố","detail":"Trước trận"}]'::jsonb,
  '[{"name":"1. Nguyễn Tiến Linh","rating":80},{"name":"2. Vinícius Jr","rating":89},{"name":"3. Rodrygo","rating":85},{"name":"4. Đỗ Hùng Dũng","rating":77}]'::jsonb
),
(
  'rma-bar', 'la-liga', 'La Liga', 'finished', 'FT · Kết thúc', 'Đã kết thúc',
  'Real Madrid', 'RMA', 3, 2, 1, 47,
  'Barcelona', 'BAR', 1, 1, 0, 53,
  '[35,-20,48,22,-30,-15,44,30,-18,42]'::jsonb,
  '[{"label":"15''","value":65},{"label":"30''","value":82},{"label":"45''","value":58},{"label":"60''","value":70},{"label":"75''","value":85},{"label":"85''","value":74}]'::jsonb,
  '[{"id":"es1","minute":19,"type":"goal","team":"home","player":"K. Mbappé","detail":"GOAL! · 19''"},{"id":"es2","minute":41,"type":"goal","team":"away","player":"L. Yamal","detail":"GOAL! · 41''"},{"id":"es3","minute":78,"type":"goal","team":"home","player":"J. Bellingham","detail":"GOAL! · 78''"}]'::jsonb,
  '[{"name":"1. K. Mbappé","rating":92},{"name":"2. J. Bellingham","rating":89},{"name":"3. L. Yamal","rating":85},{"name":"4. F. Valverde","rating":83}]'::jsonb
),
(
  'cahn-hn', 'v-league-1', 'V.League 1', 'live', 'Phút 52''', 'Đang diễn ra',
  'CAHN', 'CAHN', 1, 1, 0, 56,
  'Hà Nội FC', 'HN', 1, 0, 1, 44,
  '[30,40,12,-15,-28,36,20,-24,18,32]'::jsonb,
  '[{"label":"15''","value":50},{"label":"30''","value":68},{"label":"45''","value":62},{"label":"60''","value":75},{"label":"75''","value":55},{"label":"85''","value":60}]'::jsonb,
  '[{"id":"vl1","minute":29,"type":"goal","team":"home","player":"Leo Artur","detail":"GOAL! · 29''"},{"id":"vl2","minute":48,"type":"goal","team":"away","player":"Nguyễn Văn Quyết","detail":"GOAL! · 48''"}]'::jsonb,
  '[{"name":"1. Nguyễn Quang Hải","rating":85},{"name":"2. Nguyễn Văn Quyết","rating":84},{"name":"3. Leo Artur","rating":82},{"name":"4. Nguyễn Filip","rating":79}]'::jsonb
)
on conflict (id) do nothing;

-- Bật Supabase Realtime cho matches và match_comments
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'matches'
  ) then
    alter publication supabase_realtime add table public.matches;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'match_comments'
  ) then
    alter publication supabase_realtime add table public.match_comments;
  end if;
end $$;
