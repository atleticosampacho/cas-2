
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '../../utils/supabase/server';
import FixtureAdmin from '../../components/fixture-admin';

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Consultamos el perfil y el rol del usuario en Supabase.
  const { data: admin } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .maybeSingle();

  if (!admin || admin.role !== 'admin_general') {
    return (
      <main className="admin-shell">
        <h1>Acceso no autorizado</h1>
        <p>Tu usuario no tiene permisos para administrar el club.</p>
        <Link href="/">Volver al sitio</Link>
      </main>
    );
  }

  const [
    { data: teams },
    { data: fixtures },
    { data: categories },
  ] = await Promise.all([
    supabase.from('club_teams').select('*').order('name'),
    supabase
      .from('fixtures')
      .select('*,home_team:club_teams!fixtures_home_team_id_fkey(id,name,crest_path),away_team:club_teams!fixtures_away_team_id_fkey(id,name,crest_path)')
      .order('round_number')
      .order('kickoff_at'),
    supabase.from('youth_categories').select('*').order('sort_order'),
  ]);

  return (
    <main className="admin-shell">
      <header className="admin-head">
        <div>
          <span className="eyebrow">PANEL DEL CLUB</span>
          <h1>Administración del Club Atlético Sampacho</h1>
          <p>
            Sesión: {user.email} · Rol: {admin.role}
          </p>
        </div>

        <form action="/auth/signout" method="post">
          <button className="logout">Cerrar sesión</button>
        </form>
      </header>

      <FixtureAdmin
        teams={teams ?? []}
        fixtures={fixtures ?? []}
        categories={categories ?? []}
      />

      <p className="admin-note">
        Panel de administración del club.
      </p>
    </main>
  );
}
