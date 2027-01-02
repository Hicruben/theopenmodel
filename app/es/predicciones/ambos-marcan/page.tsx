import Link from "next/link";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../../components/Crest";
import { Kickoff } from "../../../components/Kickoff";

export const metadata = {
  title: "Pronósticos Ambos Marcan (BTTS) Hoy — Probabilidad y Cuotas Justas",
  description:
    "Partidos de las cinco grandes ligas europeas con mayor probabilidad de Ambos Equipos Marcan (BTTS), goles esperados (xG) y cuotas justas actualizadas cada día.",
  alternates: {
    canonical: "/es/predicciones/ambos-marcan/",
    languages: {
      en: "/predictions/btts/",
      es: "/es/predicciones/ambos-marcan/",
      fr: "/fr/pronostics/les-deux-equipes-marquent/",
      pt: "/pt/palpites/ambas-marcam/",
    },
  },
};

export default function SpanishBttsPage() {
  const pool = upcomingFixtures(80).map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    return { f, p, mk };
  });

  const topBtts = [...pool].sort((a, b) => b.mk.btts - a.mk.btts).slice(0, 20);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Pronósticos Ambos Marcan (BTTS) — Top 20 Próximos Partidos",
    numberOfItems: Math.min(10, topBtts.length),
    itemListElement: topBtts.slice(0, 10).map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${item.f.home.club} vs ${item.f.away.club} — Ambos Marcan (${pct(item.mk.btts)})`,
      url: `https://theopenmodel.com/match/${item.f.slug}/`,
    })),
  };

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="es">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="crumbs">
        <Link href="/es/">Inicio ES</Link> › <Link href="/es/predicciones/hoy/">Predicciones</Link> › Ambos marcan (BTTS)
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Pronósticos Ambos Marcan (BTTS)
      </h1>
      <p className="pagedesc">
        Los próximos encuentros de Premier League, La Liga, Serie A, Bundesliga y Ligue 1 ordenados por
        probabilidad estadística de que ambos equipos anoten al menos un gol (modelo Elo → Dixon-Coles).
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/es/predicciones/hoy/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Predicciones de hoy →
        </Link>
        <Link href="/es/predicciones/mas-de-2-5-goles/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Más de 2.5 goles →
        </Link>
        <Link href="/es/predicciones/fin-de-semana/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Fin de semana →
        </Link>
        <Link href="/predictions/btts/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          English version →
        </Link>
      </div>

      <section>
        <div className="lg-head">
          <h2>Mayor probabilidad de Ambos Marcan (BTTS Sí)</h2>
          <span className="updated">top 20 próximos partidos</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Partido</th>
                <th>Liga</th>
                <th>Inicio</th>
                <th className="r">xG local</th>
                <th className="r">xG visita</th>
                <th className="r">Ambos marcan</th>
                <th className="r">Cuota justa</th>
                <th className="r">Más 2.5</th>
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
                  <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}><Kickoff iso={f.date} locale="es-ES" /></td>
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
