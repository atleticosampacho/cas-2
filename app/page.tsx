import Link from 'next/link';
import { createClient } from '../utils/supabase/server';

type Team = { id: string; name: string; crest_path: string | null };
type Fixture = { id: string; competition: 'first_division' | 'youth'; round_number: number; kickoff_at: string | null; home_goals: number | null; away_goals: number | null; status: string; home_team: Team | null; away_team: Team | null };

function TeamBadge({ team }: { team: Team | null }) {
  return <div className="team"><div className="crest">{team?.crest_path ? <img src={team.crest_path} alt={`Escudo ${team.name}`} /> : <span>CAS</span>}</div><strong>{team?.name ?? 'Equipo'}</strong></div>;
}
function MatchCard({ title, fixture }: { title: string; fixture?: Fixture }) {
  return <section className="match-card"><div className="match-heading">{title}</div>{fixture ? <><div className="match-teams"><TeamBadge team={fixture.home_team}/><div className="score">{fixture.status === 'played' ? `${fixture.home_goals ?? 0} – ${fixture.away_goals ?? 0}` : 'VS'}</div><TeamBadge team={fixture.away_team}/></div><div className="match-meta">{fixture.kickoff_at ? new Date(fixture.kickoff_at).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' }) : `Fecha ${fixture.round_number}`} · {fixture.status === 'played' ? 'Finalizado' : fixture.status === 'postponed' ? 'Suspendido' : 'Pendiente'}</div></> : <p className="empty">Todavía no hay partidos cargados.</p>}</section>;
}

export default async function Home() {
  let firstNext: Fixture | undefined;
  let youthNext: Fixture | undefined;
  let firstLast: Fixture | undefined;
  let loadError = false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url && key) {
    try {
      const supabase = await createClient();
      const select = 'id,competition,round_number,kickoff_at,home_goals,away_goals,status,home_team:club_teams!fixtures_home_team_id_fkey(id,name,crest_path),away_team:club_teams!fixtures_away_team_id_fkey(id,name,crest_path)';
      const [nextFirst, nextYouth, lastFirst] = await Promise.all([
        supabase.from('fixtures').select(select).eq('competition','first_division').in('status',['scheduled','postponed']).order('kickoff_at',{ascending:true,nullsFirst:false}).order('round_number').limit(1).maybeSingle(),
        supabase.from('fixtures').select(select).eq('competition','youth').in('status',['scheduled','postponed']).order('kickoff_at',{ascending:true,nullsFirst:false}).order('round_number').limit(1).maybeSingle(),
        supabase.from('fixtures').select(select).eq('competition','first_division').eq('status','played').order('kickoff_at',{ascending:false}).limit(1).maybeSingle()
      ]);
      firstNext = nextFirst.data ? ({
  ...nextFirst.data,
  home_team: Array.isArray(nextFirst.data.home_team) ? nextFirst.data.home_team[0] ?? null : nextFirst.data.home_team,
  away_team: Array.isArray(nextFirst.data.away_team) ? nextFirst.data.away_team[0] ?? null : nextFirst.data.away_team
} as unknown as Fixture) : undefined;
youthNext = nextYouth.data ? ({
  ...nextYouth.data,
  home_team: Array.isArray(nextYouth.data.home_team) ? nextYouth.data.home_team[0] ?? null : nextYouth.data.home_team,
  away_team: Array.isArray(nextYouth.data.away_team) ? nextYouth.data.away_team[0] ?? null : nextYouth.data.away_team
} as unknown as Fixture) : undefined;
     firstLast = lastFirst.data ? ({
  ...lastFirst.data,
  home_team: Array.isArray(lastFirst.data.home_team) ? lastFirst.data.home_team[0] ?? null : lastFirst.data.home_team,
  away_team: Array.isArray(lastFirst.data.away_team) ? lastFirst.data.away_team[0] ?? null : lastFirst.data.away_team
} as unknown as Fixture) : undefined;
      loadError = Boolean(nextFirst.error || nextYouth.error || lastFirst.error);
    } catch { loadError = true; }
  }
  return <main>
    <header className="topbar"><Link href="/" className="brand"><span className="brand-mark">CAS</span><span>CLUB ATLÉTICO SAMPACHO<small>EL MIL RAYITAS · FUNDADO EN 1922</small></span></Link><nav><a href="#fixture">Fixture</a><a href="#club">El club</a><Link href="/login">Administración</Link></nav></header>
    <section className="hero"><div className="hero-copy"><span className="eyebrow">ORGULLO DE SAMPACHO</span><h1>Una pasión que<br/><em>nos une.</em></h1><p>Bienvenidos al sitio oficial del Club Atlético Sampacho.</p><a className="primary" href="#fixture">Ver próximos partidos</a></div><div className="hero-stamp">CAS<br/><small>1922</small></div></section>
    <section className="content" id="fixture"><div className="section-title"><span>EL FÚTBOL DEL ATLÉTICO</span><h2>Partidos y resultados</h2><p>La información de cada jornada, siempre actualizada.</p></div>
      {loadError && <p className="notice">No se pudo consultar el fixture. Revisá la configuración de Supabase y las políticas de acceso.</p>}
      <div className="match-grid"><MatchCard title="PRÓXIMA FECHA · PRIMERA DIVISIÓN" fixture={firstNext}/><MatchCard title="PRÓXIMA FECHA · INFERIORES" fixture={youthNext}/><MatchCard title="ÚLTIMO PARTIDO · PRIMERA DIVISIÓN" fixture={firstLast}/></div>
      <p className="fixture-link"><Link href="/fixture">Consultar fixture completo →</Link></p>
    </section>
    <section className="club-strip" id="club"><div><span className="eyebrow">MÁS QUE UN CLUB</span><h2>Una historia compartida.<br/>Un futuro de todos.</h2></div><p>Fútbol · Patín · Gimnasia artística · Hockey · Rugby · Bochas</p></section>
    <footer>© Club Atlético Sampacho · Sampacho, Córdoba <span>Pasión que se lleva en el corazón.</span></footer>
  </main>;
}
