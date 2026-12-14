/** Modelos y reglas del fixture del Club Atlético Sampacho.
 * Primera: 19 jornadas, 10 partidos por jornada (fixture completo).
 * Inferiores: un partido del Atlético por jornada, compartido por categorías.
 */
export type MatchStatus = 'scheduled' | 'played' | 'postponed' | 'cancelled';
export type CompetitionKind = 'first_division' | 'youth';

export interface ClubTeam {
  id: string;
  name: string;
  crestUrl: string | null;
}

export interface Match {
  id: string;
  competition: CompetitionKind;
  round: number;
  homeTeam: ClubTeam;
  awayTeam: ClubTeam;
  kickoffAt: string | null; // ISO date/time; null si está sin confirmar
  homeGoals: number | null;
  awayGoals: number | null;
  status: MatchStatus;
}

export interface YouthCategory {
  id: string;
  name: string; // editable desde el panel; el id permanece estable
  active: boolean;
  sortOrder: number;
}

export interface FixtureData {
  firstDivision: Match[]; // hasta 190 partidos: 19 x 10
  youth: Match[];          // solo partidos de Atlético Sampacho
  youthCategories: YouthCategory[];
}

export function getNextMatch(matches: Match[], now = new Date()): Match | null {
  return matches
    .filter(m => m.status === 'scheduled' && m.kickoffAt && new Date(m.kickoffAt) >= now)
    .sort((a, b) => new Date(a.kickoffAt!).getTime() - new Date(b.kickoffAt!).getTime())[0] ?? null;
}

export function getLastFirstDivisionMatch(matches: Match[]): Match | null {
  return matches
    .filter(m => m.competition === 'first_division' && m.status === 'played' && m.kickoffAt)
    .sort((a, b) => new Date(b.kickoffAt!).getTime() - new Date(a.kickoffAt!).getTime())[0] ?? null;
}

export function isValidFirstDivisionRound(matches: Match[], round: number): boolean {
  return matches.filter(m => m.competition === 'first_division' && m.round === round).length === 10;
}

export function isValidFirstDivisionFixture(matches: Match[]): boolean {
  return Array.from({ length: 19 }, (_, i) => i + 1).every(round => isValidFirstDivisionRound(matches, round));
}
