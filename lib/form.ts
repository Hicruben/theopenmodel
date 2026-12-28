// Live domestic league standings & recent 5-match form computed directly from
// data/results-2026.json (synced daily from football-data.co.uk — zero paid API needed).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

interface RawResult {
  id: number;
  date: string;
  league: string;
  home: string;
  away: string;
  hg: number;
  ag: number;
}

export interface FormMatch {
  date: string;
  opponent: string;
  isHome: boolean;
  gf: number;
  ga: number;
  outcome: "W" | "D" | "L";
}

export interface LiveStandingRow {
  club: string;
  pos: number;
  played: number;
  won: number;
  draw: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  form: FormMatch[]; // oldest -> newest (last 5)
}

let cacheByLeague: Map<string, LiveStandingRow[]> | null = null;

function buildAll(): Map<string, LiveStandingRow[]> {
  if (cacheByLeague) return cacheByLeague;
  const map = new Map<string, LiveStandingRow[]>();
  const p = join(process.cwd(), "data", "results-2026.json");
  if (!existsSync(p)) {
    cacheByLeague = map;
    return map;
  }

  let rows: RawResult[] = [];
  try {
    const raw = JSON.parse(readFileSync(p, "utf8"));
    rows = (Object.values(raw.results ?? {}) as RawResult[]).sort((a, b) => a.date.localeCompare(b.date));
  } catch {
    cacheByLeague = map;
    return map;
  }

  const byLeague = new Map<string, Map<string, Omit<LiveStandingRow, "pos">>>();
  const ensure = (league: string, club: string) => {
    if (!byLeague.has(league)) byLeague.set(league, new Map());
    const lm = byLeague.get(league)!;
    if (!lm.has(club)) {
      lm.set(club, { club, played: 0, won: 0, draw: 0, lost: 0, gf: 0, ga: 0, gd: 0, pts: 0, form: [] });
    }
    return lm.get(club)!;
  };

  for (const r of rows) {
    if (typeof r.hg !== "number" || typeof r.ag !== "number") continue;
    const h = ensure(r.league, r.home);
    const a = ensure(r.league, r.away);

    h.played++; a.played++;
    h.gf += r.hg; h.ga += r.ag; h.gd = h.gf - h.ga;
    a.gf += r.ag; a.ga += r.hg; a.gd = a.gf - a.ga;

    const hOut: "W" | "D" | "L" = r.hg > r.ag ? "W" : r.hg < r.ag ? "L" : "D";
    const aOut: "W" | "D" | "L" = r.ag > r.hg ? "W" : r.ag < r.hg ? "L" : "D";

    if (hOut === "W") { h.won++; h.pts += 3; a.lost++; }
    else if (hOut === "L") { a.won++; a.pts += 3; h.lost++; }
    else { h.draw++; h.pts += 1; a.draw++; a.pts += 1; }

    h.form.push({ date: r.date.slice(0, 10), opponent: r.away, isHome: true, gf: r.hg, ga: r.ag, outcome: hOut });
    a.form.push({ date: r.date.slice(0, 10), opponent: r.home, isHome: false, gf: r.ag, ga: r.hg, outcome: aOut });
  }

  for (const [league, clubsMap] of byLeague.entries()) {
    const sorted = Array.from(clubsMap.values())
      .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || a.club.localeCompare(b.club))
      .map((row, idx) => ({
        ...row,
        pos: idx + 1,
        form: row.form.slice(-5),
      }));
    map.set(league, sorted);
  }

  cacheByLeague = map;
  return map;
}

export function leagueLiveStandings(leagueSlug: string): LiveStandingRow[] {
  return buildAll().get(leagueSlug) ?? [];
}

export function clubLiveStanding(leagueSlug: string, clubName: string): LiveStandingRow | null {
  return leagueLiveStandings(leagueSlug).find((r) => r.club === clubName) ?? null;
}
