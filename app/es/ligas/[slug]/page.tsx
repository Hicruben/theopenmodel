import Link from "next/link";
import { notFound } from "next/navigation";
import { LEAGUES, leagueBySlug, leagueClubs, flagUrl } from "@/lib/data";
import { seasonOdds } from "@/lib/season";
import { pct, shade } from "@/lib/ui";
import { Crest } from "../../../components/Crest";

export function generateStaticParams() {
  return LEAGUES.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const league = leagueBySlug(slug);
  if (!league) return {};
  return {
    title: `Supercomputadora ${league.name} 2026–27 — Tabla Proyectada, Título y Descenso`,
    description: `Predicción de la tabla final de ${league.name} 2026–27 con 5.000 simulaciones diarias de Monte Carlo: puntos esperados, probabilidad de campeón, Champions y descenso.`,
    alternates: {
      canonical: `/es/ligas/${league.slug}/`,
      languages: {
        en: `/league/${league.slug}/table/`,
        es: `/es/ligas/${league.slug}/`,
        fr: `/fr/ligues/${league.slug}/`,
        pt: `/pt/ligas/${league.slug}/`,
      },
    },
  };
}

export default async function SpanishLeagueTablePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const league = leagueBySlug(slug);
  if (!league) notFound();
  const odds = seasonOdds(league.slug, leagueClubs(league));

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="es">
      <p className="crumbs">
        <Link href="/es/">Inicio ES</Link> › {league.name}
      </p>
      <h1 className="pagetitle" style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="flag" src={flagUrl(league.flagCode, 40)} width={28} height={21} alt="" />
        Supercomputadora {league.name} 2026–27
      </h1>
      <p className="pagedesc">
        Tabla final proyectada tras 5.000 simulaciones diarias basadas en el rating ClubElo y el calendario
        restante de {league.name}.{" "}
        <Link href={`/league/${league.slug}/table/`}>Ver versión en inglés →</Link>
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "16px 0 22px" }}>
        {LEAGUES.map((l) => (
          <Link
            key={l.slug}
            href={`/es/ligas/${l.slug}/`}
            className="mono"
            style={{
              fontSize: 11,
              padding: "6px 11px",
              border: `1px solid ${l.slug === league.slug ? "var(--accent)" : "var(--rule-strong)"}`,
              background: l.slug === league.slug ? "var(--accent)" : "var(--panel)",
              color: l.slug === league.slug ? "var(--button-ink)" : "var(--ink-soft)",
              textDecoration: "none",
              fontWeight: l.slug === league.slug ? 600 : 400,
            }}
          >
            {l.name}
          </Link>
        ))}
      </div>

      <div className="panel tight" style={{ overflowX: "auto" }}>
        <table className="data">
          <thead>
            <tr>
              <th>#</th>
              <th>Club</th>
              <th className="r">Elo</th>
              <th className="r">Pts esp.</th>
              <th className="c">Campeón</th>
              <th className="c">Top 4</th>
              <th className="c">Descenso</th>
            </tr>
          </thead>
          <tbody>
            {odds.map((o, idx) => (
              <tr key={o.slug}>
                <td className="num" style={{ color: "var(--muted)" }}>{idx + 1}</td>
                <td>
                  <Link href={`/team/${o.slug}/`} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <Crest club={o.club} slug={o.slug} size="sm" />
                    {o.club}
                  </Link>
                </td>
                <td className="num r" style={{ color: "var(--muted)" }}>{Math.round(o.elo)}</td>
                <td className="num r"><b>{o.avgPts.toFixed(1)}</b></td>
                <td className="num c" style={shade(o.title, "gold")}>{pct(o.title)}</td>
                <td className="num c" style={shade(o.top4, "green")}>{pct(o.top4)}</td>
                <td className="num c" style={shade(o.releg, "red")}>{pct(o.releg)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
