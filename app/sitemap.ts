import type { MetadataRoute } from "next";
export const dynamic = "force-static";
import { LEAGUES, leagueClubs } from "@/lib/data";
import { allFixtures, fixtureDates } from "@/lib/fixtures";
import { allBriefs } from "@/lib/briefs";
import { uclAllMatches } from "@/lib/ucl";

const SITE = "https://theopenmodel.com";

// Sitemap includes all core pages, leagues, teams, match pages and matchday pages.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // The whole site re-exports every day via CI, so forecast-driven pages genuinely
  // change daily — surface that with lastModified so crawlers revisit the fresh numbers.
  const core: MetadataRoute.Sitemap = [
    { url: `${SITE}/`, changeFrequency: "daily", priority: 1, lastModified: now },
    { url: `${SITE}/champions-league/`, changeFrequency: "daily", priority: 0.95, lastModified: now },
    { url: `${SITE}/predictions/today/`, changeFrequency: "daily", priority: 0.95, lastModified: now },
    { url: `${SITE}/predictions/weekend/`, changeFrequency: "daily", priority: 0.95, lastModified: now },
    { url: `${SITE}/predictions/over-2-5-goals/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/predictions/btts/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/es/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/es/predicciones/hoy/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/es/predicciones/fin-de-semana/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/es/predicciones/mas-de-2-5-goles/`, changeFrequency: "daily", priority: 0.85, lastModified: now },
    { url: `${SITE}/es/predicciones/ambos-marcan/`, changeFrequency: "daily", priority: 0.85, lastModified: now },
    { url: `${SITE}/fr/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/fr/pronostics/aujourd-hui/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/fr/pronostics/week-end/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/fr/pronostics/plus-de-2-5-buts/`, changeFrequency: "daily", priority: 0.85, lastModified: now },
    { url: `${SITE}/fr/pronostics/les-deux-equipes-marquent/`, changeFrequency: "daily", priority: 0.85, lastModified: now },
    { url: `${SITE}/pt/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/pt/palpites/hoje/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/pt/palpites/fim-de-semana/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/pt/palpites/mais-de-2-5-gols/`, changeFrequency: "daily", priority: 0.85, lastModified: now },
    { url: `${SITE}/pt/palpites/ambas-marcam/`, changeFrequency: "daily", priority: 0.85, lastModified: now },
    { url: `${SITE}/matches/`, changeFrequency: "daily", priority: 0.9, lastModified: now },
    { url: `${SITE}/scores/`, changeFrequency: "daily", priority: 0.85, lastModified: now },
    { url: `${SITE}/tools/`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/tools/scenario/`, changeFrequency: "weekly", priority: 0.75 },
    { url: `${SITE}/tools/parlay/`, changeFrequency: "daily", priority: 0.8, lastModified: now },
    { url: `${SITE}/tools/schedule/`, changeFrequency: "daily", priority: 0.8, lastModified: now },
    { url: `${SITE}/leagues/`, changeFrequency: "weekly", priority: 0.7, lastModified: now },
    { url: `${SITE}/movers/`, changeFrequency: "weekly", priority: 0.7, lastModified: now },
    { url: `${SITE}/clearest-calls/`, changeFrequency: "daily", priority: 0.8, lastModified: now },
    { url: `${SITE}/data/`, changeFrequency: "weekly", priority: 0.6, lastModified: now },
    { url: `${SITE}/snapshots/`, changeFrequency: "daily", priority: 0.6, lastModified: now },
    { url: `${SITE}/guide/`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/methodology/`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/about/`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE}/privacy/`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE}/record/`, changeFrequency: "daily", priority: 0.8, lastModified: now },
    { url: `${SITE}/world-cup-2026/`, changeFrequency: "monthly", priority: 0.6 },
  ];
  const leagues = LEAGUES.flatMap((l) => [
    { url: `${SITE}/league/${l.slug}/`, changeFrequency: "daily" as const, priority: 0.9, lastModified: now },
    { url: `${SITE}/league/${l.slug}/table/`, changeFrequency: "daily" as const, priority: 0.85, lastModified: now },
    { url: `${SITE}/league/${l.slug}/fixtures/`, changeFrequency: "daily" as const, priority: 0.7, lastModified: now },
    { url: `${SITE}/league/${l.slug}/scorers/`, changeFrequency: "weekly" as const, priority: 0.65 },
    { url: `${SITE}/es/ligas/${l.slug}/`, changeFrequency: "daily" as const, priority: 0.85, lastModified: now },
    { url: `${SITE}/fr/ligues/${l.slug}/`, changeFrequency: "daily" as const, priority: 0.85, lastModified: now },
    { url: `${SITE}/pt/ligas/${l.slug}/`, changeFrequency: "daily" as const, priority: 0.85, lastModified: now },
  ]);
  const teams = LEAGUES.flatMap((l) => leagueClubs(l)).map((c) => ({
    url: `${SITE}/team/${c.slug}/`, changeFrequency: "daily" as const, priority: 0.6, lastModified: now,
  }));
  const news: MetadataRoute.Sitemap = [
    { url: `${SITE}/news/`, changeFrequency: "daily", priority: 0.8, lastModified: now },
    ...allBriefs().map((b) => ({ url: `${SITE}/news/${b.slug}/`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
  const matches = allFixtures().map((f) => ({
    url: `${SITE}/match/${f.slug}/`, changeFrequency: "daily" as const, priority: 0.8, lastModified: now,
  }));
  const uclMatches = uclAllMatches().map((m) => ({
    url: `${SITE}/champions-league/${m.slug}/`, changeFrequency: "daily" as const, priority: 0.8, lastModified: now,
  }));
  const matchDates = fixtureDates()
    .map((d) => ({ url: `${SITE}/matches/${d}/`, changeFrequency: "daily" as const, priority: 0.75, lastModified: now }));
  return [...core, ...leagues, ...news, ...teams, ...matches, ...uclMatches, ...matchDates];
}
