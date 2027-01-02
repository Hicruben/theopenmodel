import Link from "next/link";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../../components/Crest";
import { Kickoff } from "../../../components/Kickoff";

export const metadata = {
  title: "Pronostic Les Deux Équipes Marquent (BTTS) Aujourd'hui — Probabilités & Cotes Justes",
  description:
    "Matchs des cinq grands championnats européens avec la plus forte probabilité de Les deux équipes marquent (BTTS Oui), buts attendus (xG) et cotes justes mis à jour chaque jour.",
  alternates: {
    canonical: "/fr/pronostics/les-deux-equipes-marquent/",
    languages: {
      en: "/predictions/btts/",
      es: "/es/predicciones/ambos-marcan/",
      fr: "/fr/pronostics/les-deux-equipes-marquent/",
      pt: "/pt/palpites/ambas-marcam/",
    },
  },
};

export default function FrenchBttsPage() {
  const pool = upcomingFixtures(80).map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    return { f, p, mk };
  });

  const topBtts = [...pool].sort((a, b) => b.mk.btts - a.mk.btts).slice(0, 20);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Pronostics Les Deux Équipes Marquent (BTTS) — Top 20 prochains matchs",
    numberOfItems: Math.min(10, topBtts.length),
    itemListElement: topBtts.slice(0, 10).map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${item.f.home.club} vs ${item.f.away.club} — Les deux équipes marquent (${pct(item.mk.btts)})`,
      url: `https://theopenmodel.com/match/${item.f.slug}/`,
    })),
  };

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="fr">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="crumbs">
        <Link href="/fr/">Accueil FR</Link> › <Link href="/fr/pronostics/aujourd-hui/">Pronostics</Link> › Les deux équipes marquent
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Pronostics Les deux équipes marquent (BTTS)
      </h1>
      <p className="pagedesc">
        Les prochaines rencontres de Ligue 1, Premier League, La Liga, Serie A et Bundesliga classées par
        probabilité statistique que les deux clubs inscrivent au moins un but (modèle Elo → Dixon-Coles).
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/fr/pronostics/aujourd-hui/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Pronostics d&apos;aujourd&apos;hui →
        </Link>
        <Link href="/fr/pronostics/plus-de-2-5-buts/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Plus de 2,5 buts →
        </Link>
        <Link href="/fr/pronostics/week-end/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Pronostics du week-end →
        </Link>
        <Link href="/predictions/btts/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Version anglaise →
        </Link>
      </div>

      <section>
        <div className="lg-head">
          <h2>Plus forte probabilité de BTTS Oui</h2>
          <span className="updated">top 20 prochains matchs</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Match</th>
                <th>Ligue</th>
                <th>Coup d&apos;envoi</th>
                <th className="r">xG dom.</th>
                <th className="r">xG ext.</th>
                <th className="r">BTTS Oui</th>
                <th className="r">Cote juste</th>
                <th className="r">Plus 2,5</th>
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
                  <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}><Kickoff iso={f.date} locale="fr-FR" /></td>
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
    </main>
  );
}
