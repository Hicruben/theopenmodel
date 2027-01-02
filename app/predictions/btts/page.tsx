import Link from "next/link";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../components/Crest";
import { Kickoff } from "../../components/Kickoff";

export const metadata = {
  title: "Both Teams to Score (BTTS) Predictions Today — Probability & Fair Odds",
  description:
    "Daily updated Both Teams to Score (BTTS Yes & No) football predictions across the Premier League, La Liga, Serie A, Bundesliga and Ligue 1. Model probabilities, xG and break-even fair odds.",
  alternates: {
    canonical: "/predictions/btts/",
    languages: {
      en: "/predictions/btts/",
      es: "/es/predicciones/ambos-marcan/",
      fr: "/fr/pronostics/les-deux-equipes-marquent/",
      pt: "/pt/palpites/ambas-marcam/",
    },
  },
};

export default function BttsPredictionsPage() {
  const pool = upcomingFixtures(80).map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    return { f, p, mk };
  });

  const topBtts = [...pool].sort((a, b) => b.mk.btts - a.mk.btts).slice(0, 20);
  const topNoBtts = [...pool].sort((a, b) => a.mk.btts - b.mk.btts).slice(0, 10);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Top Both Teams to Score (BTTS) Football Predictions",
    numberOfItems: Math.min(10, topBtts.length),
    itemListElement: topBtts.slice(0, 10).map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${item.f.home.club} vs ${item.f.away.club} — BTTS (${pct(item.mk.btts)})`,
      url: `https://theopenmodel.com/match/${item.f.slug}/`,
    })),
  };

  return (
    <main className="wrap" style={{ maxWidth: 1080 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="crumbs">
        <Link href="/">Home</Link> › <Link href="/predictions/today/">Predictions</Link> › Both teams to score (BTTS)
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Both teams to score (BTTS) predictions
      </h1>
      <p className="pagedesc">
        Upcoming top-five-league fixtures ranked by the estimated probability that both clubs score at least
        once, derived from our Elo → Dixon-Coles scoreline matrix. Updated daily.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/predictions/today/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Today&apos;s predictions →
        </Link>
        <Link href="/predictions/over-2-5-goals/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Over 2.5 goals →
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
          <h2>Highest BTTS probabilities</h2>
          <span className="updated">top 20 upcoming matches</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Match</th>
                <th>League</th>
                <th>Kickoff</th>
                <th className="r">Home xG</th>
                <th className="r">Away xG</th>
                <th className="r">BTTS Yes</th>
                <th className="r">Fair odds</th>
                <th className="r">Over 2.5</th>
              </tr>
            </thead>
            <tbody>
              {topBtts.map(({ f, p, mk }) => (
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
                  <td className="num r mono">{p.xgHome.toFixed(2)}</td>
                  <td className="num r mono">{p.xgAway.toFixed(2)}</td>
                  <td className="num r" style={{ color: "var(--accent)", fontWeight: 700 }}>{pct(mk.btts)}</td>
                  <td className="num r mono" style={{ color: "var(--ink-soft)" }}>{fairOdds(mk.btts)}</td>
                  <td className="num r" style={{ color: "var(--ink-soft)" }}>{pct(mk.over25)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="lg-head">
          <h2>Most likely BTTS No (clean-sheet watch)</h2>
          <span className="updated">lowest both-teams-to-score %</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Match</th>
                <th>League</th>
                <th>Kickoff</th>
                <th className="r">Home xG</th>
                <th className="r">Away xG</th>
                <th className="r">BTTS No</th>
                <th className="r">Fair odds</th>
              </tr>
            </thead>
            <tbody>
              {topNoBtts.map(({ f, p, mk }) => {
                const bttsNo = Math.max(0.01, 1 - mk.btts);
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
                    <td className="num r mono">{p.xgHome.toFixed(2)}</td>
                    <td className="num r mono">{p.xgAway.toFixed(2)}</td>
                    <td className="num r" style={{ color: "var(--win)", fontWeight: 700 }}>{pct(bttsNo)}</td>
                    <td className="num r mono" style={{ color: "var(--ink-soft)" }}>{fairOdds(bttsNo)}</td>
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
