import Link from "next/link";
import { upcomingFixtures } from "@/lib/fixtures";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Crest } from "../../../components/Crest";
import { Kickoff } from "../../../components/Kickoff";

export const metadata = {
  title: "Palpites Ambas Marcam (BTTS) Hoje — Probabilidade e Odds Justas",
  description:
    "Jogos das cinco grandes ligas europeias com maior probabilidade de Ambas Equipes Marcam (BTTS Sim), gols esperados (xG) e odds justas atualizadas todos os dias.",
  alternates: {
    canonical: "/pt/palpites/ambas-marcam/",
    languages: {
      en: "/predictions/btts/",
      es: "/es/predicciones/ambos-marcan/",
      fr: "/fr/pronostics/les-deux-equipes-marquent/",
      pt: "/pt/palpites/ambas-marcam/",
    },
  },
};

export default function PortugueseBttsPage() {
  const pool = upcomingFixtures(80).map((f) => {
    const p = matchProb(f.home.elo, f.away.elo);
    const mk = marketProbs(f.home.elo, f.away.elo);
    return { f, p, mk };
  });

  const topBtts = [...pool].sort((a, b) => b.mk.btts - a.mk.btts).slice(0, 20);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Palpites Ambas Marcam (BTTS) — Top 10 próximos jogos",
    numberOfItems: Math.min(10, topBtts.length),
    itemListElement: topBtts.slice(0, 10).map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${item.f.home.club} vs ${item.f.away.club} — Ambas Marcam (${pct(item.mk.btts)})`,
      url: `https://theopenmodel.com/match/${item.f.slug}/`,
    })),
  };

  return (
    <main className="wrap" style={{ maxWidth: 1080 }} lang="pt">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="crumbs">
        <Link href="/pt/">Início PT</Link> › <Link href="/pt/palpites/hoje/">Palpites</Link> › Ambas marcam (BTTS)
      </p>
      <h1 className="pagetitle" style={{ marginTop: 6 }}>
        Palpites Ambas Marcam (BTTS)
      </h1>
      <p className="pagedesc">
        Os próximos jogos de Premier League, La Liga, Serie A, Bundesliga e Ligue 1 classificados pela
        probabilidade estatística de ambos os clubes marcarem pelo menos um gol (modelo Elo → Dixon-Coles).
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}>
        <Link href="/pt/palpites/hoje/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Palpites de hoje →
        </Link>
        <Link href="/pt/palpites/mais-de-2-5-gols/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Mais de 2.5 gols →
        </Link>
        <Link href="/pt/palpites/fim-de-semana/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Palpites do fim de semana →
        </Link>
        <Link href="/predictions/btts/" className="btn" style={{ fontSize: 12, padding: "8px 14px" }}>
          Versão em inglês →
        </Link>
      </div>

      <section>
        <div className="lg-head">
          <h2>Maior probabilidade de Ambas Marcam (Sim)</h2>
          <span className="updated">top 20 próximos jogos</span>
        </div>
        <div className="panel tight" style={{ overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Jogo</th>
                <th>Liga</th>
                <th>Início</th>
                <th className="r">xG casa</th>
                <th className="r">xG fora</th>
                <th className="r">Ambas marcam</th>
                <th className="r">Odd justa</th>
                <th className="r">Mais 2.5</th>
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
                  <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}><Kickoff iso={f.date} locale="pt-BR" /></td>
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
