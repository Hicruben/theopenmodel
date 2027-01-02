import Link from "next/link";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../components/Crest";
import { Kickoff } from "../../components/Kickoff";

export const metadata = {
  title: "Over 2.5 Goals Predictions Today — Highest xG Matches & Fair Odds",
  description:
    "Daily updated Over 2.5 goals football predictions across the Premier League, La Liga, Serie A, Bundesliga and Ligue 1. Ranked by Dixon-Coles Poisson probability, expected goals (xG) and fair odds.",
  alternates: {
    canonical: "/predictions/over-2-5-goals/",
    languages: {
      en: "/predictions/over-2-5-goals/",
      es: "/es/predicciones/mas-de-2-5-goles/",
      fr: "/fr/pronostics/plus-de-2-5-buts/",
      pt: "/pt/palpites/mais-de-2-5-gols/",
    },
  },
};

export default function Over25PredictionsPage() {
  const pool = upcomingFixtures(80).map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    const totalXg = p.xgHome + p.xgAway;
    return { f, p, mk, totalXg };
  });

  const topOver = [...pool].sort((a, b) => b.mk.over25 - a.mk.over25).slice(0, 20);
  const topUnder = [...pool].sort((a, b) => a.mk.over25 - b.mk.over25).slice(0, 10);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Top Over 2.5 Goals Football Predictions",
    numberOfItems: Math.min(10, topOver.length),
    itemListElement: topOver.slice(0, 10).map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${item.f.home.club} vs ${item.f.away.club} — Over 2.5 Goals (${pct(item.mk.over25)})`,
      url: `https://theopenmodel.com/match/${item.f.slug}/`,
    })),
  };

  return (
    <main className="wrap" style={{ maxWidth: 1080 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="crumbs">
        <Link href="/">Home</Link> › <Link href="/predictions/today/">Predictions</Link> › Over 2.5 goals
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Over 2.5 goals predictions
      </h1>
      <p className="pagedesc">
        Upcoming top-five-league matches ranked by estimated probability of 3 or more total goals,
        calculated from our Elo → Dixon-Coles bivariate Poisson model. Updated daily with zero bookmaker margin.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/predictions/today/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Today&apos;s predictions →
        </Link>
        <Link href="/predictions/btts/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          BTTS predictions →
        </Link>
        <Link href="/predictions/weekend/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Weekend slate →
        </Link>
        <Link href="/tools/parlay/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Parlay reality check →
        </Link>
      </div>

      <section style={{ marginBottom: 30 }}>
        <div className="lg-head">
          <h2>Highest Over 2.5 goals probabilities</h2>
          <span className="updated">top 20 upcoming matches</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Match</th>
                <th>League</th>
                <th>Kickoff</th>
                <th className="r">Exp. goals</th>
                <th className="r">Over 2.5</th>
                <th className="r">Fair odds</th>
                <th className="r">BTTS</th>
              </tr>
            </thead>
            <tbody>
              {topOver.map(({ f, mk, totalXg }) => (
                <tr key={f.id}>
                  <td>
                    <Link href={`/match/${f.slug}/`} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <Crest club={f.home.club} slug={f.home.slug} size="sm" />
                      {f.home.club} <span style={{ color: "var(--muted)", fontWeight: 400 }}>v</span> {f.away.club}
                      <Crest club={f.away.club} slug={f.away.slug} size="sm" />
                    </Link>
                  </td>
                  <td className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>{f.league.name}</td>
                  <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}><Kickoff iso={f.date} /></td>
                  <td className="num r mono">{totalXg.toFixed(2)}</td>
                  <td className="num r" style={{ color: "var(--accent)", fontWeight: 700 }}>{pct(mk.over25)}</td>
                  <td className="num r mono" style={{ color: "var(--ink-soft)" }}>{fairOdds(mk.over25)}</td>
                  <td className="num r" style={{ color: "var(--ink-soft)" }}>{pct(mk.btts)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="lg-head">
          <h2>Most likely Under 2.5 goals (tight matches)</h2>
          <span className="updated">lowest expected goals</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Match</th>
                <th>League</th>
                <th>Kickoff</th>
                <th className="r">Exp. goals</th>
                <th className="r">Under 2.5</th>
                <th className="r">Fair odds</th>
              </tr>
            </thead>
            <tbody>
              {topUnder.map(({ f, mk, totalXg }) => {
                const under25 = Math.max(0.01, 1 - mk.over25);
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
                    <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}><Kickoff iso={f.date} /></td>
                    <td className="num r mono">{totalXg.toFixed(2)}</td>
                    <td className="num r" style={{ color: "var(--win)", fontWeight: 700 }}>{pct(under25)}</td>
                    <td className="num r mono" style={{ color: "var(--ink-soft)" }}>{fairOdds(under25)}</td>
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
