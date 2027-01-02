import Link from "next/link";
import { LEAGUES, flagUrl } from "@/lib/data";
import { fixturesOn, nextFixtureDate, upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../../components/Crest";
import { Kickoff } from "../../../components/Kickoff";

export const metadata = {
  title: "Predicciones de Fútbol Hoy: Probabilidades, xG y Cuotas Justas",
  description:
    "Pronósticos de fútbol hoy con probabilidades Elo → Dixon-Coles, Más de 2.5 goles, Ambos Marcan y cuotas justas sin margen en las 5 grandes ligas de Europa.",
  alternates: {
    canonical: "/es/predicciones/hoy/",
    languages: {
      en: "/predictions/today/",
      es: "/es/predicciones/hoy/",
      fr: "/fr/pronostics/aujourd-hui/",
      pt: "/pt/palpites/hoje/",
    },
  },
};

function spanishTag(home: number, draw: number, away: number, totalXg: number, over25: number): { label: string; color: string } {
  const top = Math.max(home, away);
  const dog = Math.min(home, away);
  if (top >= 0.66) return { label: "Gran favorito", color: "var(--win)" };
  if (totalXg >= 3.05 || over25 >= 0.62) return { label: `Festival de goles (${totalXg.toFixed(1)} xG)`, color: "var(--accent)" };
  if (dog >= 0.28 && top <= 0.48) return { label: "Alerta de sorpresa", color: "var(--accent)" };
  if (draw >= 0.295) return { label: `Riesgo empate (${Math.round(draw * 100)}%)`, color: "var(--muted)" };
  return { label: "Equilibrado", color: "var(--muted)" };
}

export default function SpanishTodayPredictionsPage() {
  const todayIso = new Date().toISOString().slice(0, 10);
  const todayMatches = fixturesOn(todayIso);
  const activeDate = todayMatches.length > 0 ? todayIso : nextFixtureDate();
  const list = todayMatches.length > 0 ? todayMatches : fixturesOn(activeDate);
  const fallbackList = list.length > 0 ? list : upcomingFixtures(15);

  const enriched = fallbackList.map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    const topProb = Math.max(p.home, p.draw, p.away);
    const pick = p.home >= p.away && p.home >= p.draw ? f.home.club : p.away >= p.home && p.away >= p.draw ? f.away.club : "Empate";
    const tag = spanishTag(p.home, p.draw, p.away, p.xgHome + p.xgAway, mk.over25);
    return { f, p, mk, topProb, pick, tag };
  });

  const strongest = [...enriched].sort((a, b) => b.topProb - a.topProb)[0];
  const mostGoals = [...enriched].sort((a, b) => (b.p.xgHome + b.p.xgAway) - (a.p.xgHome + a.p.xgAway))[0];
  const closest = [...enriched].sort((a, b) => Math.abs(a.p.home - a.p.away) - Math.abs(b.p.home - b.p.away))[0];

  const byLeague = LEAGUES.map((l) => ({
    league: l,
    items: enriched.filter((x) => x.f.league.slug === l.slug),
  })).filter((g) => g.items.length > 0);

  const dateLabel = new Date(`${activeDate}T12:00:00Z`).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="es">
      <p className="crumbs">
        <Link href="/es/">Inicio ES</Link> › Predicciones de hoy
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Predicciones de fútbol hoy
      </h1>
      <p className="pagedesc">
        {todayMatches.length > 0
          ? `Los ${enriched.length} partidos de hoy (${dateLabel}) en las cinco grandes ligas europeas con probabilidades de victoria, empate, goles esperados y cuotas justas.`
          : `Hoy no hay jornada en las cinco grandes ligas — mostramos la próxima fecha (${dateLabel}, ${enriched.length} partidos).`}{" "}
        <Link href="/es/predicciones/fin-de-semana/">Ver jornada del fin de semana →</Link>
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/es/predicciones/fin-de-semana/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Pronósticos fin de semana →
        </Link>
        <Link href="/es/predicciones/mas-de-2-5-goles/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Más de 2.5 goles →
        </Link>
        <Link href="/es/predicciones/ambos-marcan/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Ambos marcan (BTTS) →
        </Link>
        <Link href="/es/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Supercomputadora por liga →
        </Link>
        <Link href="/predictions/today/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          English version →
        </Link>
      </div>

      {strongest && mostGoals && closest && (
        <section className="grid cols-3" style={{ marginBottom: 28 }}>
          <Link href={`/match/${strongest.f.slug}/`} className="panel panel-link">
            <span className="eyebrow plain">Favorito más claro</span>
            <strong style={{ display: "block", fontSize: 18, marginTop: 8, fontFamily: "var(--font-head)" }}>
              {strongest.f.home.club} vs {strongest.f.away.club}
            </strong>
            <div className="mono tnum" style={{ fontSize: 12.5, color: "var(--accent)", marginTop: 6 }}>
              {strongest.pick} {pct(strongest.topProb)} · Cuota justa {fairOdds(strongest.topProb)}
            </div>
          </Link>
          <Link href={`/match/${mostGoals.f.slug}/`} className="panel panel-link">
            <span className="eyebrow plain">Más goles esperados</span>
            <strong style={{ display: "block", fontSize: 18, marginTop: 8, fontFamily: "var(--font-head)" }}>
              {mostGoals.f.home.club} vs {mostGoals.f.away.club}
            </strong>
            <div className="mono tnum" style={{ fontSize: 12.5, color: "var(--accent)", marginTop: 6 }}>
              {(mostGoals.p.xgHome + mostGoals.p.xgAway).toFixed(2)} xG · Más de 2.5: {pct(mostGoals.mk.over25)}
            </div>
          </Link>
          <Link href={`/match/${closest.f.slug}/`} className="panel panel-link">
            <span className="eyebrow plain">Duelo más parejo</span>
            <strong style={{ display: "block", fontSize: 18, marginTop: 8, fontFamily: "var(--font-head)" }}>
              {closest.f.home.club} vs {closest.f.away.club}
            </strong>
            <div className="mono tnum" style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 6 }}>
              {pct(closest.p.home)} / {pct(closest.p.draw)} / {pct(closest.p.away)}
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
                  <th className="r">Cuota justa</th>
                  <th>Lectura</th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ f, p, topProb, tag }) => (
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
                    <td className="num r mono" style={{ color: "var(--ink-soft)" }}>{fairOdds(topProb)}</td>
                    <td>
                      <span className="mono" style={{ fontSize: 10.5, color: tag.color }}>
                        {tag.label}
                      </span>
                    </td>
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
