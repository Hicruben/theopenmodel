import Link from "next/link";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../../components/Crest";
import { Kickoff } from "../../../components/Kickoff";

export const metadata = {
  title: "Palpites Mais de 2.5 Gols Hoje — Gols Esperados (xG) e Odds Justas",
  description:
    "Jogos das cinco grandes ligas europeias com maior probabilidade de Mais de 2.5 gols e Ambas Marcam (BTTS), calculados diariamente via Elo → Dixon-Coles.",
  alternates: {
    canonical: "/pt/palpites/mais-de-2-5-gols/",
    languages: {
      en: "/predictions/over-2-5-goals/",
      es: "/es/predicciones/mas-de-2-5-goles/",
      fr: "/fr/pronostics/plus-de-2-5-buts/",
      pt: "/pt/palpites/mais-de-2-5-gols/",
    },
  },
};

export default function PortugueseOver25Page() {
  const pool = upcomingFixtures(80).map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    return { f, p, mk, totalXg: p.xgHome + p.xgAway };
  });

  const topOver = [...pool].sort((a, b) => b.mk.over25 - a.mk.over25).slice(0, 20);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Palpites Mais de 2.5 Gols — Top 10 próximos jogos",
    numberOfItems: Math.min(10, topOver.length),
    itemListElement: topOver.slice(0, 10).map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${item.f.home.club} vs ${item.f.away.club} — Mais de 2.5 gols (${pct(item.mk.over25)})`,
      url: `https://theopenmodel.com/match/${item.f.slug}/`,
    })),
  };

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="pt">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="crumbs">
        <Link href="/pt/">Início PT</Link> › <Link href="/pt/palpites/hoje/">Palpites</Link> › Mais de 2.5 gols
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Palpites Mais de 2.5 gols
      </h1>
      <p className="pagedesc">
        Os próximos jogos de Premier League, La Liga, Serie A, Bundesliga e Ligue 1 ordenados pela
        maior probabilidade de 3 ou mais gols segundo nosso modelo Poisson bivariado Dixon-Coles.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/pt/palpites/hoje/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Palpites de hoje →
        </Link>
        <Link href="/pt/palpites/fim-de-semana/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Palpites do fim de semana →
        </Link>
        <Link href="/pt/palpites/ambas-marcam/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Ambas marcam (BTTS) →
        </Link>
        <Link href="/predictions/over-2-5-goals/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Versão em inglês →
        </Link>
      </div>

      <section>
        <div className="lg-head">
          <h2>Maior probabilidade de Mais de 2.5 gols</h2>
          <span className="updated">top 20 próximos jogos</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Jogo</th>
                <th>Liga</th>
                <th>Início</th>
                <th className="r">xG total</th>
                <th className="r">Mais 2.5</th>
                <th className="r">Odd justa</th>
                <th className="r">Ambas marcam</th>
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
                  <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}><Kickoff iso={f.date} locale="pt-BR" /></td>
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
