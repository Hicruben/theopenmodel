import Link from "next/link";
import { LEAGUES, flagUrl, leagueClubs } from "@/lib/data";
import { seasonOdds } from "@/lib/season";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../components/Crest";

export const metadata = {
  title: "Predicciones de Fútbol y Supercomputadora 2026–27 (En Español)",
  description:
    "Pronósticos estadísticos diarios para Premier League, La Liga, Serie A, Bundesliga y Ligue 1: probabilidades reales Elo → Dixon-Coles, cuotas justas y tabla proyectada por Monte Carlo.",
  alternates: {
    canonical: "/es/",
    languages: {
      en: "/",
      es: "/es/",
      fr: "/fr/",
      pt: "/pt/",
    },
  },
};

export default function SpanishHubPage() {
  const nextMatches = upcomingFixtures(12);
  const leagueLeaders = LEAGUES.map((league) => {
    const odds = seasonOdds(league.slug, leagueClubs(league));
    return { league, leader: odds[0], second: odds[1] };
  });

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="es">
      <p className="crumbs">
        <Link href="/">English</Link> · <Link href="/fr/">Français</Link> · <Link href="/pt/">Português</Link> › Español
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Predicciones de fútbol y supercomputadora 2026–27
      </h1>
      <p className="pagedesc">
        Modelo estadístico abierto (Elo → Dixon-Coles → 5.000 simulaciones de Monte Carlo), actualizado
        cada mañana para las cinco grandes ligas europeas. Sin cajas negras ni pronósticos inventados:
        probabilidades transparentes, goles esperados y cuotas justas sin margen de casa de apuestas.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "18px 0 28px" }}>
        <Link href="/es/predicciones/hoy/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Predicciones de hoy →
        </Link>
        <Link href="/es/predicciones/fin-de-semana/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Pronósticos del fin de semana →
        </Link>
        <Link href="/es/predicciones/mas-de-2-5-goles/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Más de 2.5 goles →
        </Link>
        <Link href="/es/predicciones/ambos-marcan/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Ambos marcan (BTTS) →
        </Link>
        <Link href="/tools/parlay/" className="btn" style={{ fontSize: 12.5, padding: "9px 16px" }}>
          Calculadora de combinadas (Parlay) →
        </Link>
      </div>

      <section style={{ marginBottom: 30 }}>
        <div className="lg-head">
          <h2>Supercomputadora por liga (2026–27)</h2>
          <span className="updated">5.000 simulaciones diarias</span>
        </div>
        <div className="grid cols-3">
          {leagueLeaders.map(({ league, leader, second }) => (
            <Link key={league.slug} href={`/es/ligas/${league.slug}/`} className="panel panel-link">
              <span className="eyebrow plain" style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="flag" src={flagUrl(league.flagCode, 20)} width={16} height={12} alt="" />
                {league.name}
              </span>
              {leader && (
                <div style={{ marginTop: 10 }}>
                  <strong style={{ display: "block", fontSize: 20, fontFamily: "var(--font-head)" }}>
                    Favorito: {leader.club}
                  </strong>
                  <div className="mono tnum" style={{ fontSize: 12.5, color: "var(--accent)", marginTop: 4 }}>
                    Título {pct(leader.title)} · {leader.avgPts.toFixed(1)} pts esp.
                  </div>
                  {second && (
                    <div className="mono tnum" style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 4 }}>
                      2.º {second.club} ({pct(second.title)})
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
          <h2>Próximos partidos destacados</h2>
          <Link href="/es/predicciones/hoy/">Ver jornada completa →</Link>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Partido</th>
                <th>Liga</th>
                <th className="r">Local</th>
                <th className="r">Empate</th>
                <th className="r">Visita</th>
                <th className="r">Cuota justa</th>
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
