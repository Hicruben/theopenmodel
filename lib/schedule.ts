import { LEAGUES, leagueClubs } from "./data";
import { allFixtures } from "./fixtures";
import { HOME_ADV_CLUB } from "./model";

export interface FixtureDifficultyItem {
  matchSlug: string;
  date: string;
  opponent: string;
  opponentSlug: string;
  isHome: boolean;
  effectiveOppElo: number;
  tier: 1 | 2 | 3 | 4 | 5; // 1 = easiest, 5 = toughest
}

export interface ClubScheduleRow {
  slug: string;
  club: string;
  leagueSlug: string;
  leagueName: string;
  elo: number;
  avgOppElo: number;
  avgTier: number;
  fixtures: FixtureDifficultyItem[];
}

export function eloToTier(effectiveOppElo: number): 1 | 2 | 3 | 4 | 5 {
  if (effectiveOppElo < 1580) return 1;
  if (effectiveOppElo < 1680) return 2;
  if (effectiveOppElo < 1780) return 3;
  if (effectiveOppElo < 1885) return 4;
  return 5;
}

export function allScheduleDifficulty(count = 5): ClubScheduleRow[] {
  const nowIso = new Date().toISOString();
  const upcoming = allFixtures().filter((f) => f.date > nowIso);

  const byClub = new Map<string, FixtureDifficultyItem[]>();
  for (const fx of upcoming) {
    // Home club faces away.elo - HOME_ADV_CLUB/2 effectively; away club faces home.elo + HOME_ADV_CLUB/2
    const hList = byClub.get(fx.home.slug) ?? [];
    if (hList.length < count) {
      const eff = Math.round(fx.away.elo - HOME_ADV_CLUB * 0.5);
      hList.push({
        matchSlug: fx.slug,
        date: fx.date.slice(5, 10),
        opponent: fx.away.club,
        opponentSlug: fx.away.slug,
        isHome: true,
        effectiveOppElo: eff,
        tier: eloToTier(eff),
      });
      byClub.set(fx.home.slug, hList);
    }

    const aList = byClub.get(fx.away.slug) ?? [];
    if (aList.length < count) {
      const eff = Math.round(fx.home.elo + HOME_ADV_CLUB * 0.5);
      aList.push({
        matchSlug: fx.slug,
        date: fx.date.slice(5, 10),
        opponent: fx.home.club,
        opponentSlug: fx.home.slug,
        isHome: false,
        effectiveOppElo: eff,
        tier: eloToTier(eff),
      });
      byClub.set(fx.away.slug, aList);
    }
  }

  const rows: ClubScheduleRow[] = [];
  for (const league of LEAGUES) {
    for (const c of leagueClubs(league)) {
      const list = byClub.get(c.slug) ?? [];
      if (!list.length) continue;
      const avgOppElo = Math.round(list.reduce((s, x) => s + x.effectiveOppElo, 0) / list.length);
      const avgTier = +(list.reduce((s, x) => s + x.tier, 0) / list.length).toFixed(2);
      rows.push({
        slug: c.slug,
        club: c.club,
        leagueSlug: league.slug,
        leagueName: league.name,
        elo: c.elo,
        avgOppElo,
        avgTier,
        fixtures: list,
      });
    }
  }
  return rows.sort((a, b) => a.avgOppElo - b.avgOppElo);
}

export function clubScheduleDifficulty(slug: string, count = 5): ClubScheduleRow | null {
  return allScheduleDifficulty(count).find((r) => r.slug === slug) ?? null;
}
