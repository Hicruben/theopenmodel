import Link from "next/link";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../../components/Crest";
import { Kickoff } from "../../../components/Kickoff";

export const metadata = {
  title: "Pronostic Plus de 2,5 Buts Aujourd'hui — xG et Cotes Justes",
  description:
    "Matchs des cinq grands championnats européens avec la plus forte probabilité de Plus de 2,5 buts et Les deux équipes marquent (BTTS), calculés chaque jour via Elo → Dixon-Coles.",
  alternates: {
    canonical: "/fr/pronostics/plus-de-2-5-buts/",
    languages: {
      en: "/predictions/over-2-5-goals/",
      es: "/es/predicciones/mas-de-2-5-goles/",
      fr: "/fr/pronostics/plus-de-2-5-buts/",
      pt: "/pt/palpites/mais-de-2-5-gols/",
    },
  },
};

export default function FrenchOver25Page() {
  const pool = upcomingFixtures(80).map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    return { f, p, mk, totalXg: p.xgHome + p.xgAway };
  });

  const topOver = [...pool].sort((a, b) => b.mk.over25 - a.mk.over25).slice(0, 20);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Pronostics Plus de 2,5 buts — Top 20 prochains matchs",
    numberOfItems: Math.min(10, topOver.length),
    itemListElement: topOver.slice(0, 10).map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${item.f.home.club} vs ${item.f.away.club} — Plus de 2,5 buts (${pct(item.mk.over25)})`,
      url: `https://theopenmodel.com/match/${item.f.slug}/`,
    })),
  };

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="fr">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="crumbs">
        <Link href="/fr/">Accueil FR</Link> › <Link href="/fr/pronostics/aujourd-hui/">Pronostics</Link> › Plus de 2,5 buts
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Pronostics Plus de 2,5 buts
      </h1>
      <p className="pagedesc">
        Les prochains matchs de Ligue 1, Premier League, La Liga, Serie A et Bundesliga classés par
        probabilité d&apos;enregistrer 3 buts ou plus selon notre modèle Poisson bivarié Dixon-Coles.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/fr/pronostics/aujourd-hui/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Pronostics d&apos;aujourd&apos;hui →
        </Link>
        <Link href="/fr/pronostics/week-end/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Pronostics du week-end →
        </Link>
        <Link href="/fr/pronostics/les-deux-equipes-marquent/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Les deux équipes marquent →
        </Link>
        <Link href="/predictions/over-2-5-goals/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Version anglaise →
        </Link>
      </div>

      <section>
        <div className="lg-head">
          <h2>Plus forte probabilité de Plus de 2,5 buts</h2>
          <span className="updated">top 20 prochains matchs</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Match</th>
                <th>Ligue</th>
                <th>Coup d&apos;envoi</th>
                <th className="r">xG total</th>
                <th className="r">Plus 2,5</th>
                <th className="r">Cote juste</th>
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
                  <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}><Kickoff iso={f.date} locale="fr-FR" /></td>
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
    </main>
  );
}
