import Link from "next/link";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../../components/Crest";
import { Kickoff } from "../../../components/Kickoff";

export const metadata = {
  title: "Pronósticos Más de 2.5 Goles Hoy — Goles Esperados (xG) y Cuotas Justas",
  description:
    "Partidos de las cinco grandes ligas europeas con mayor probabilidad de Más de 2.5 goles y Ambos Marcan (BTTS), calculados cada día con el modelo estadístico Elo → Dixon-Coles.",
  alternates: {
    canonical: "/es/predicciones/mas-de-2-5-goles/",
    languages: {
      en: "/predictions/over-2-5-goals/",
      es: "/es/predicciones/mas-de-2-5-goles/",
      fr: "/fr/pronostics/plus-de-2-5-buts/",
      pt: "/pt/palpites/mais-de-2-5-gols/",
    },
  },
};

export default function SpanishOver25Page() {
  const pool = upcomingFixtures(80).map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    return { f, p, mk, totalXg: p.xgHome + p.xgAway };
  });

  const topOver = [...pool].sort((a, b) => b.mk.over25 - a.mk.over25).slice(0, 20);

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="es">
      <p className="crumbs">
        <Link href="/es/">Inicio ES</Link> › <Link href="/es/predicciones/hoy/">Predicciones</Link> › Más de 2.5 goles
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Pronósticos Más de 2.5 goles
      </h1>
      <p className="pagedesc">
        Los próximos partidos de Premier League, La Liga, Serie A, Bundesliga y Ligue 1 ordenados por mayor
        probabilidad de registrar 3 o más goles según nuestro modelo Poisson bivariado Dixon-Coles.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/es/predicciones/hoy/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Predicciones de hoy →
        </Link>
        <Link href="/es/predicciones/fin-de-semana/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Pronósticos fin de semana →
        </Link>
        <Link href="/es/predicciones/ambos-marcan/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Ambos marcan (BTTS) →
        </Link>
        <Link href="/predictions/over-2-5-goals/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          English version →
        </Link>
      </div>

      <section>
        <div className="lg-head">
          <h2>Mayor probabilidad de Más de 2.5 goles</h2>
          <span className="updated">top 20 próximos partidos</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Partido</th>
                <th>Liga</th>
                <th>Inicio</th>
                <th className="r">xG total</th>
                <th className="r">Más 2.5</th>
                <th className="r">Cuota justa</th>
                <th className="r">Ambos marcan</th>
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
                  <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}><Kickoff iso={f.date} locale="es-ES" /></td>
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
