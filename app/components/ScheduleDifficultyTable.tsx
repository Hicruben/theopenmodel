"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ClubScheduleRow } from "@/lib/schedule";

const TIER_COLORS: Record<1 | 2 | 3 | 4 | 5, { bg: string; fg: string; border: string }> = {
  1: { bg: "rgba(76, 192, 109, 0.16)", fg: "var(--win)", border: "var(--win)" },
  2: { bg: "rgba(76, 192, 109, 0.07)", fg: "var(--ink)", border: "var(--rule-strong)" },
  3: { bg: "var(--paper)", fg: "var(--ink-soft)", border: "var(--rule-strong)" },
  4: { bg: "var(--accent-dim)", fg: "var(--accent)", border: "var(--accent)" },
  5: { bg: "rgba(224, 90, 58, 0.16)", fg: "var(--loss)", border: "var(--loss)" },
};

export function ScheduleDifficultyTable({ rows }: { rows: ClubScheduleRow[] }) {
  const [leagueFilter, setLeagueFilter] = useState<string>("all");
  const [sortDir, setSortDir] = useState<"easiest" | "toughest">("easiest");

  const leagues = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of rows) map.set(r.leagueSlug, r.leagueName);
    return Array.from(map.entries());
  }, [rows]);

  const filtered = useMemo(() => {
    const base = leagueFilter === "all" ? rows : rows.filter((r) => r.leagueSlug === leagueFilter);
    return [...base].sort((a, b) =>
      sortDir === "easiest" ? a.avgOppElo - b.avgOppElo : b.avgOppElo - a.avgOppElo
    );
  }, [rows, leagueFilter, sortDir]);

  return (
    <div>
      <div className="scenario-tabs" role="tablist" aria-label="Filter clubs by league">
        <button
          type="button"
          role="tab"
          aria-selected={leagueFilter === "all"}
          onClick={() => setLeagueFilter("all")}
          style={leagueFilter === "all" ? { color: "var(--accent)", boxShadow: "inset 0 -2px 0 var(--accent)" } : undefined}
        >
          ALL CLUBS ({rows.length})
        </button>
        {leagues.map(([slug, name]) => (
          <button
            key={slug}
            type="button"
            role="tab"
            aria-selected={leagueFilter === slug}
            onClick={() => setLeagueFilter(slug)}
            style={leagueFilter === slug ? { color: "var(--accent)", boxShadow: "inset 0 -2px 0 var(--accent)" } : undefined}
          >
            {name.toUpperCase()}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div className="mono" style={{ fontSize: 11, color: "var(--muted)", display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <span>DIFFICULTY SCALE (1–5):</span>
          <span style={{ color: "var(--win)" }}>1–2 Easiest</span>
          <span>3 Balanced</span>
          <span style={{ color: "var(--accent)" }}>4 Tough</span>
          <span style={{ color: "var(--loss)" }}>5 Brutal</span>
        </div>
        <div className="odds-seg" role="group" aria-label="Sort schedule difficulty">
          <button
            type="button"
            onClick={() => setSortDir("easiest")}
            className={sortDir === "easiest" ? "is-active" : undefined}
          >
            Easiest first
          </button>
          <button
            type="button"
            onClick={() => setSortDir("toughest")}
            className={sortDir === "toughest" ? "is-active" : undefined}
          >
            Toughest first
          </button>
        </div>
      </div>

      <div className="panel tight" style={{ overflowX: "auto" }}>
        <table className="data">
          <thead>
            <tr>
              <th>#</th>
              <th>Club</th>
              <th>League</th>
              <th className="r">Avg opp Elo</th>
              <th>Next 5 fixtures (H = Home · A = Away)</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, idx) => (
              <tr key={r.slug}>
                <td className="num" style={{ color: "var(--muted)" }}>{idx + 1}</td>
                <td>
                  <Link href={`/team/${r.slug}/`} style={{ fontWeight: 600 }}>
                    {r.club}
                  </Link>
                </td>
                <td className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>{r.leagueName}</td>
                <td className="num r mono" style={{ fontWeight: 700, color: r.avgOppElo >= 1800 ? "var(--loss)" : r.avgOppElo <= 1650 ? "var(--win)" : "var(--ink)" }}>
                  {r.avgOppElo}
                </td>
                <td>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {r.fixtures.map((fx) => {
                      const st = TIER_COLORS[fx.tier];
                      return (
                        <Link
                          key={fx.matchSlug}
                          href={`/match/${fx.matchSlug}/`}
                          className="mono tnum"
                          title={`${fx.isHome ? "Home vs" : "Away at"} ${fx.opponent} (${fx.date}) · Eff. Elo ${fx.effectiveOppElo} · Difficulty ${fx.tier}/5`}
                          style={{
                            fontSize: 10.5,
                            padding: "4px 7px",
                            borderRadius: 2,
                            border: `1px solid ${st.border}`,
                            background: st.bg,
                            color: st.fg,
                            textDecoration: "none",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {fx.isHome ? "H" : "A"} · {fx.opponent}
                        </Link>
                      );
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
