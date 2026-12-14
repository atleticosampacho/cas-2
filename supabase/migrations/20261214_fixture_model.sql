-- MODELO PROPUESTO PARA EL FIXTURE. No ejecutar todavía en producción.
-- Antes de aplicarlo hay que revisar las tablas existentes y definir RLS
-- según los roles reales del club.

create table if not exists public.club_teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  crest_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.youth_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.fixtures (
  id uuid primary key default gen_random_uuid(),
  competition text not null check (competition in ('first_division', 'youth')),
  round_number integer not null check (round_number between 1 and 19),
  home_team_id uuid not null references public.club_teams(id),
  away_team_id uuid not null references public.club_teams(id),
  kickoff_at timestamptz,
  home_goals integer check (home_goals is null or home_goals >= 0),
  away_goals integer check (away_goals is null or away_goals >= 0),
  status text not null default 'scheduled'
    check (status in ('scheduled', 'played', 'postponed', 'cancelled')),
  created_at timestamptz not null default now(),
  check (home_team_id <> away_team_id)
);

create index if not exists fixtures_competition_round_idx
  on public.fixtures (competition, round_number);
create index if not exists fixtures_kickoff_idx
  on public.fixtures (kickoff_at);

-- Reglas de negocio que debe validar el backend al guardar:
-- 1) Primera: exactamente 10 partidos por fecha y 19 fechas (190 partidos).
-- 2) Inferiores: solo partidos de Atlético Sampacho; un encuentro por jornada,
--    compartido por todas las categorías activas.
-- 3) Los nombres de categorías se editan sin cambiar su UUID, para no perder
--    vínculos con tablas, resultados o información histórica.
-- 4) Las imágenes de escudos se guardan en Supabase Storage y aquí solo se
--    almacena crest_path. No hacer público el padrón de socios ni pagos.
