import Link from "next/link";
import { LEAGUES, flagUrl } from "@/lib/data";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../../components/Crest";
import { Kickoff } from "../../../components/Kickoff";

export const metadata = {
  title: "Pronósticos de Fútbol Fin de Semana — Sábado y Domingo (Probabilidades y Cuotas)",
  description:
    "Predicciones del fin de semana para Premier League, La Liga, Serie A, Bundesliga y Ligue 1. Probabilidades Elo → Dixon-Coles, favoritos, alertas de sorpresa y cuotas justas.",
  alternates: {
    canonical: "/es/predicciones/fin-de-semana/",
    languages: {
      en: "/predictions/weekend/",
      es: "/es/predicciones/fin-de-semana/",
      fr: "/fr/pronostics/week-end/",
      pt: "/pt/palpites/fim-de-semana/",
    },
  },
};

function isWeekendDay(iso: string): boolean {
  const day = new Date(iso).getUTCDay();
  return day === 5 || day === 6 || day === 0;
}

export default function SpanishWeekendPredictionsPage() {
  const pool = upcomingFixtures(120);
  const firstWeekend = pool.find((f) => isWeekendDay(f.date));
  const anchorTs = firstWeekend ? new Date(firstWeekend.date).getTime() : Date.now();
  const slate = firstWeekend
    ? pool.filter((f) => {
        const dt = new Date(f.date).getTime() - anchorTs;
        return dt >= -12 * 3600_000 && dt <= 78 * 3600_000 && isWeekendDay(f.date);
      })
    : pool.slice(0, 25);

  const enriched = slate.map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    const topProb = Math.max(p.home, p.draw, p.away);
    const pick = p.home >= p.away && p.home >= p.draw ? f.home.club : p.away >= p.home && p.away >= p.draw ? f.away.club : "Empate";
    return { f, p, mk, topProb, pick };
  });

  const banker = [...enriched].sort((a, b) => b.topProb - a.topProb)[0];
  const upset =
    [...enriched]
      .filter((x) => Math.min(x.p.home, x.p.away) >= 0.25)
      .sort((a, b) => Math.abs(a.p.home - a.p.away) - Math.abs(b.p.home - b.p.away))[0] ?? enriched[0];
  const goalFest = [...enriched].sort((a, b) => (b.p.xgHome + b.p.xgAway) - (a.p.xgHome + a.p.xgAway))[0];

  const byLeague = LEAGUES.map((l) => ({
    league: l,
    items: enriched.filter((x) => x.f.league.slug === l.slug),
  })).filter((g) => g.items.length > 0);

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="es">
      <p className="crumbs">
        <Link href="/es/">Inicio ES</Link> › Pronósticos del fin de semana
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Pronósticos de fútbol fin de semana
      </h1>
      <p className="pagedesc">
        Todos los partidos de viernes a domingo ({enriched.length} encuentros) en las cinco grandes ligas
        europeas con probabilidades Elo → Dixon-Coles, Más de 2.5 goles y cuotas justas. Actualizado cada mañana.{" "}
        <Link href="/es/predicciones/hoy/">Ver partidos de hoy →</Link>
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/es/predicciones/hoy/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Predicciones de hoy →
        </Link>
        <Link href="/tools/parlay/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Armar combinada (Parlay) →
        </Link>
        <Link href="/predictions/weekend/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          English version →
        </Link>
      </div>

      {banker && upset && goalFest && (
        <section className="grid cols-3" style={{ marginBottom: 28 }}>
          <Link href={`/match/${banker.f.slug}/`} className="panel panel-link">
            <span className="eyebrow plain">Favorito del fin de semana</span>
            <strong style={{ display: "block", fontSize: 18, marginTop: 8, fontFamily: "var(--font-head)" }}>
              {banker.f.home.club} vs {banker.f.away.club}
            </strong>
            <div className="mono tnum" style={{ fontSize: 12.5, color: "var(--win)", marginTop: 6 }}>
              {banker.pick} {pct(banker.topProb)} · Cuota justa {fairOdds(banker.topProb)}
            </div>
          </Link>
          <Link href={`/match/${upset.f.slug}/`} className="panel panel-link">
            <span className="eyebrow plain">Alerta de sorpresa</span>
            <strong style={{ display: "block", fontSize: 18, marginTop: 8, fontFamily: "var(--font-head)" }}>
              {upset.f.home.club} vs {upset.f.away.club}
            </strong>
            <div className="mono tnum" style={{ fontSize: 12.5, color: "var(--accent)", marginTop: 6 }}>
              {pct(upset.p.home)} / {pct(upset.p.draw)} / {pct(upset.p.away)}
            </div>
          </Link>
          <Link href={`/match/${goalFest.f.slug}/`} className="panel panel-link">
            <span className="eyebrow plain">Más goles esperados</span>
            <strong style={{ display: "block", fontSize: 18, marginTop: 8, fontFamily: "var(--font-head)" }}>
              {goalFest.f.home.club} vs {goalFest.f.away.club}
            </strong>
            <div className="mono tnum" style={{ fontSize: 12.5, color: "var(--accent)", marginTop: 6 }}>
              {(goalFest.p.xgHome + goalFest.p.xgAway).toFixed(2)} xG · Más de 2.5: {pct(goalFest.mk.over25)}
            </div>
          </Link>
        </section>
      )}

      {byLeague.map(({ league, items }) => (
        <section key={league.slug} style={{ marginBottom: 26 }}>
          <div className="lg-head">
            <h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="flag" src={flagUrl(league.flagCode, 20)} width={18} height={13} alt="" />
              {league.name}
            </h2>
            <Link href={`/es/ligas/${league.slug}/`}>Tabla proyectada →</Link>
          </div>
          <div className="panel tight" style={{ overflowX: "auto" }}>
            <table className="data">
              <thead>
                <tr>
                  <th>Partido</th>
                  <th>Inicio</th>
                  <th className="r">Local</th>
                  <th className="r">Empate</th>
                  <th className="r">Visita</th>
                  <th className="r">Más 2.5</th>
                  <th className="r">Cuota justa</th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ f, p, mk, topProb }) => (
                  <tr key={f.id}>
                    <td>
                      <Link href={`/match/${f.slug}/`} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                        <Crest club={f.home.club} slug={f.home.slug} size="sm" />
                        {f.home.club} <span style={{ color: "var(--muted)", fontWeight: 400 }}>v</span> {f.away.club}
                        <Crest club={f.away.club} slug={f.away.slug} size="sm" />
                      </Link>
                    </td>
                    <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}>
                      <Kickoff iso={f.date} locale="es-ES" />
                    </td>
                    <td className="num r" style={p.home === topProb ? { color: "var(--accent)", fontWeight: 700 } : undefined}>{pct(p.home)}</td>
                    <td className="num r" style={p.draw === topProb ? { color: "var(--accent)", fontWeight: 700 } : undefined}>{pct(p.draw)}</td>
                    <td className="num r" style={p.away === topProb ? { color: "var(--accent)", fontWeight: 700 } : undefined}>{pct(p.away)}</td>
                    <td className="num r" style={{ color: "var(--ink-soft)" }}>{pct(mk.over25)}</td>
                    <td className="num r mono" style={{ color: "var(--ink-soft)" }}>{fairOdds(topProb)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </main>
  );
}
