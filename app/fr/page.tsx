import Link from "next/link";
import { LEAGUES, flagUrl, leagueClubs } from "@/lib/data";
import { seasonOdds } from "@/lib/season";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../components/Crest";

export const metadata = {
  title: "Pronostics Foot et Superordinateur 2026–27 (Probabilités & Cotes Justes)",
  description:
    "Pronostics football statistiques quotidiens pour la Ligue 1, Premier League, La Liga, Serie A et Bundesliga : probabilités Elo → Dixon-Coles, cotes justes et classement projeté par Monte Carlo.",
  alternates: {
    canonical: "/fr/",
    languages: {
      en: "/",
      es: "/es/",
      fr: "/fr/",
      pt: "/pt/",
    },
  },
};

export default function FrenchHubPage() {
  const nextMatches = upcomingFixtures(12);
  const leagueLeaders = LEAGUES.map((league) => {
    const odds = seasonOdds(league.slug, leagueClubs(league));
    return { league, leader: odds[0], second: odds[1] };
  });

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="fr">
      <p className="crumbs">
        <Link href="/">English</Link> · <Link href="/es/">Español</Link> · <Link href="/pt/">Português</Link> › Français
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Pronostics foot et superordinateur 2026–27
      </h1>
      <p className="pagedesc">
        Modèle statistique ouvert (Elo → Dixon-Coles → 5 000 simulations de Monte Carlo), mis à jour
        chaque matin pour les cinq grands championnats européens. Aucune boîte noire : probabilités
        transparentes, buts attendus (xG) et cotes justes sans marge de bookmaker.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "18px 0 28px" }}>
        <Link href="/fr/pronostics/aujourd-hui/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Pronostics d&apos;aujourd&apos;hui →
        </Link>
        <Link href="/fr/pronostics/week-end/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Pronostics du week-end →
        </Link>
        <Link href="/fr/pronostics/plus-de-2-5-buts/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Plus de 2,5 buts →
        </Link>
        <Link href="/fr/pronostics/les-deux-equipes-marquent/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Les deux équipes marquent →
        </Link>
        <Link href="/tools/parlay/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Calculateur de combiné →
        </Link>
      </div>

      <section style={{ marginBottom: 30 }}>
        <div className="lg-head">
          <h2>Superordinateur par championnat (2026–27)</h2>
          <span className="updated">5 000 simulations quotidiennes</span>
        </div>
        <div className="grid cols-3">
          {leagueLeaders.map(({ league, leader, second }) => (
            <Link key={league.slug} href={`/fr/ligues/${league.slug}/`} className="panel panel-link">
              <span className="eyebrow plain" style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="flag" src={flagUrl(league.flagCode, 20)} width={16} height={12} alt="" />
                {league.name}
              </span>
              {leader && (
                <div style={{ marginTop: 10 }}>
                  <strong style={{ display: "block", fontSize: 20, fontFamily: "var(--font-head)" }}>
                    Favori : {leader.club}
                  </strong>
                  <div className="mono tnum" style={{ fontSize: 12.5, color: "var(--accent)", marginTop: 4 }}>
                    Titre {pct(leader.title)} · {leader.avgPts.toFixed(1)} pts att.
                  </div>
                  {second && (
                    <div className="mono tnum" style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 4 }}>
                      2e {second.club} ({pct(second.title)})
                    </div>
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="lg-head">
          <h2>Prochains matchs à l&apos;affiche</h2>
          <Link href="/fr/pronostics/aujourd-hui/">Voir la journée complète →</Link>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Match</th>
                <th>Ligue</th>
                <th className="r">Dom.</th>
                <th className="r">Nul</th>
                <th className="r">Ext.</th>
                <th className="r">Cote juste</th>
              </tr>
            </thead>
            <tbody>
              {nextMatches.map((f) => {
                const p = matchProb(f.home.elo, f.away.elo);
                const topProb = Math.max(p.home, p.draw, p.away);
                return (
                  <tr key={f.id}>
                    <td>
                      <Link href={`/match/${f.slug}/`} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                        <Crest club={f.home.club} slug={f.home.slug} size="sm" />
                        {f.home.club} <span style={{ color: "var(--muted)", fontWeight: 400 }}>v</span> {f.away.club}
                        <Crest club={f.away.club} slug={f.away.slug} size="sm" />
                      </Link>
                    </td>
                    <td className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>{f.league.name}</td>
                    <td className="num r" style={p.home === topProb ? { color: "var(--accent)", fontWeight: 700 } : undefined}>{pct(p.home)}</td>
                    <td className="num r" style={p.draw === topProb ? { color: "var(--accent)", fontWeight: 700 } : undefined}>{pct(p.draw)}</td>
                    <td className="num r" style={p.away === topProb ? { color: "var(--accent)", fontWeight: 700 } : undefined}>{pct(p.away)}</td>
                    <td className="num r mono" style={{ color: "var(--ink-soft)" }}>{fairOdds(topProb)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
