-- Base inicial segura para el módulo de fixtures del Club Atlético Sampacho.
-- Revisar las tablas existentes antes de ejecutar en el proyecto del club.
-- No contiene ni expone datos de socios, cuotas o pagos.
create table if not exists public.club_admins (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check (role in ('admin_general','coordinador_deportivo','responsable_futbol','periodista','responsable_disciplina')),
 active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.club_teams (
 id uuid primary key default gen_random_uuid(), name text not null unique, crest_path text, created_at timestamptz not null default now()
);
create table if not exists public.youth_categories (
 id uuid primary key default gen_random_uuid(), name text not null unique, active boolean not null default true, sort_order integer not null default 0, created_at timestamptz not null default now()
);
create unique index if not exists club_teams_name_uidx on public.club_teams(name);
create unique index if not exists youth_categories_name_uidx on public.youth_categories(name);

create table if not exists public.fixtures (
 id uuid primary key default gen_random_uuid(),
 competition text not null check (competition in ('first_division','youth')),
 round_number integer not null check (round_number between 1 and 60),
 home_team_id uuid not null references public.club_teams(id), away_team_id uuid not null references public.club_teams(id),
 kickoff_at timestamptz, home_goals integer check (home_goals is null or home_goals>=0), away_goals integer check (away_goals is null or away_goals>=0),
 status text not null default 'scheduled' check (status in ('scheduled','played','postponed','cancelled')),
 created_at timestamptz not null default now(), check (home_team_id<>away_team_id), check (competition<>'first_division' or round_number<=19)
);
create index if not exists fixtures_competition_round_idx on public.fixtures(competition,round_number);
create index if not exists fixtures_kickoff_idx on public.fixtures(kickoff_at);

create table if not exists public.club_settings (
 singleton boolean primary key default true check (singleton=true),
 club_team_id uuid references public.club_teams(id),
 updated_at timestamptz not null default now()
);
insert into public.club_teams(name) values ('Club Atlético Sampacho') on conflict(name) do nothing;
insert into public.club_settings(singleton,club_team_id)
select true,id from public.club_teams where name='Club Atlético Sampacho'
on conflict(singleton) do update set club_team_id=excluded.club_team_id;

create or replace function public.validate_youth_fixture_club()
returns trigger language plpgsql security definer set search_path=public
as $$
declare club_id uuid;
begin
 if new.competition='youth' then
  select club_team_id into club_id from public.club_settings where singleton=true;
  if club_id is null or (new.home_team_id<>club_id and new.away_team_id<>club_id) then
   raise exception 'El fixture de Inferiores solo admite partidos de Club Atlético Sampacho.';
  end if;
 end if;
 return new;
end; $$;
drop trigger if exists youth_fixture_must_include_club on public.fixtures;
create trigger youth_fixture_must_include_club before insert or update on public.fixtures
for each row execute function public.validate_youth_fixture_club();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('club-crests','club-crests',true,2097152,array['image/png','image/jpeg','image/webp','image/svg+xml'])
on conflict(id) do update set public=true,file_size_limit=2097152,allowed_mime_types=array['image/png','image/jpeg','image/webp','image/svg+xml'];
insert into public.youth_categories(name,sort_order) values ('Sub 17',1),('Sub 15',2),('Sub 13',3),('Categoría 2015',4),('Categoría 2016',5),('Categoría 2017',6),('Categoría 2018',7),('Categoría 2019',8),('Categoría 2020',9) on conflict do nothing;
create or replace function public.is_club_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.club_admins a where a.user_id=auth.uid() and a.active and a.role in ('admin_general','coordinador_deportivo','responsable_futbol')); $$;
alter table public.club_admins enable row level security; alter table public.club_teams enable row level security; alter table public.youth_categories enable row level security; alter table public.fixtures enable row level security; alter table public.club_settings enable row level security;
drop policy if exists "admins read own role" on public.club_admins; create policy "admins read own role" on public.club_admins for select to authenticated using (user_id=auth.uid() or public.is_club_admin());
drop policy if exists "public read teams" on public.club_teams; create policy "public read teams" on public.club_teams for select to anon,authenticated using (true);
drop policy if exists "admins manage teams" on public.club_teams; create policy "admins manage teams" on public.club_teams for all to authenticated using (public.is_club_admin()) with check (public.is_club_admin());
drop policy if exists "public read categories" on public.youth_categories; create policy "public read categories" on public.youth_categories for select to anon,authenticated using (active=true);
drop policy if exists "admins manage categories" on public.youth_categories; create policy "admins manage categories" on public.youth_categories for all to authenticated using (public.is_club_admin()) with check (public.is_club_admin());
drop policy if exists "public read fixtures" on public.fixtures; create policy "public read fixtures" on public.fixtures for select to anon,authenticated using (true);
drop policy if exists "admins manage fixtures" on public.fixtures; create policy "admins manage fixtures" on public.fixtures for all to authenticated using (public.is_club_admin()) with check (public.is_club_admin());
drop policy if exists "admins manage club settings" on public.club_settings; create policy "admins manage club settings" on public.club_settings for all to authenticated using (public.is_club_admin()) with check (public.is_club_admin());
drop policy if exists "public read club settings" on public.club_settings; create policy "public read club settings" on public.club_settings for select to anon,authenticated using (true);
drop policy if exists "public read club crests" on storage.objects; create policy "public read club crests" on storage.objects for select to anon,authenticated using (bucket_id='club-crests');
drop policy if exists "admins upload club crests" on storage.objects; create policy "admins upload club crests" on storage.objects for insert to authenticated with check (bucket_id='club-crests' and public.is_club_admin());
drop policy if exists "admins update club crests" on storage.objects; create policy "admins update club crests" on storage.objects for update to authenticated using (bucket_id='club-crests' and public.is_club_admin()) with check (bucket_id='club-crests' and public.is_club_admin());
drop policy if exists "admins delete club crests" on storage.objects; create policy "admins delete club crests" on storage.objects for delete to authenticated using (bucket_id='club-crests' and public.is_club_admin());
-- UUID del usuario administrador general creado previamente en este proyecto.
insert into public.club_admins(user_id,role,active) values ('b80aa178-e974-418e-8da1-93a97e41d393','admin_general',true) on conflict(user_id) do update set role='admin_general',active=true;
