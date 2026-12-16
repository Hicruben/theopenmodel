"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { matchProb, marketProbs } from "@/lib/model";

export interface MarketOption {
  id: string;
  label: string;
  prob: number; // 0..1
}

type OddsFormat = "decimal" | "american" | "fractional";

function formatOdds(prob: number, fmt: OddsFormat): string {
  if (!Number.isFinite(prob) || prob <= 0.001) return "—";
  const dec = 1 / prob;
  if (fmt === "decimal") return dec.toFixed(2);
  if (fmt === "american") {
    if (dec >= 2) return `+${Math.round((dec - 1) * 100)}`;
    return `${Math.round(-100 / (dec - 1))}`;
  }
  const net = dec - 1;
  const denoms = [1, 2, 4, 5, 8, 10, 20];
  let bestNum = Math.max(1, Math.round(net * 10));
  let bestDen = 10;
  let bestErr = Infinity;
  for (const d of denoms) {
    const n = Math.max(1, Math.round(net * d));
    const err = Math.abs(n / d - net);
    if (err < bestErr) {
      bestErr = err;
      bestNum = n;
      bestDen = d;
    }
  }
  return `${bestNum}/${bestDen}`;
}

export function MatchOddsChecker({
  markets,
  defaultId,
  fixtureId,
  isUpcoming,
  homeClub,
  awayClub,
  homeElo,
  awayElo,
}: {
  markets: MarketOption[];
  defaultId?: string;
  fixtureId?: number;
  isUpcoming?: boolean;
  homeClub?: string;
  awayClub?: string;
  homeElo?: number;
  awayElo?: number;
}) {
  const [fmt, setFmt] = useState<OddsFormat>("decimal");
  const [selectedId, setSelectedId] = useState<string>(defaultId || markets[0]?.id || "");
  const [bookOddsInput, setBookOddsInput] = useState<string>("");
  const [showAdjust, setShowAdjust] = useState(false);
  const [homeDelta, setHomeDelta] = useState(0);
  const [awayDelta, setAwayDelta] = useState(0);

  const canAdjust = Boolean(homeClub && awayClub && typeof homeElo === "number" && typeof awayElo === "number");
  const isAdjusted = canAdjust && (homeDelta !== 0 || awayDelta !== 0);

  const liveMarkets = useMemo<MarketOption[]>(() => {
    if (!isAdjusted || typeof homeElo !== "number" || typeof awayElo !== "number" || !homeClub || !awayClub) {
      return markets;
    }
    const p = matchProb(homeElo + homeDelta, awayElo + awayDelta);
    const mk = marketProbs(homeElo + homeDelta, awayElo + awayDelta);
    return [
      { id: "home", label: `${homeClub} win`, prob: p.home },
      { id: "draw", label: "Draw", prob: p.draw },
      { id: "away", label: `${awayClub} win`, prob: p.away },
      { id: "btts", label: "Both teams score", prob: mk.btts },
      { id: "over25", label: "Over 2.5 goals", prob: mk.over25 },
      { id: "under25", label: "Under 2.5 goals", prob: Math.max(0.001, 1 - mk.over25) },
    ];
  }, [isAdjusted, markets, homeClub, awayClub, homeElo, awayElo, homeDelta, awayDelta]);

  const active = liveMarkets.find((m) => m.id === selectedId) || liveMarkets[0];
  if (!active) return null;

  const fairDec = active.prob > 0.001 ? 1 / active.prob : 0;
  const parsedBook = Number(bookOddsInput);
  const hasBook = bookOddsInput.trim() !== "" && Number.isFinite(parsedBook) && parsedBook > 1.01;

  const impliedProb = hasBook ? 1 / parsedBook : null;
  const edge = impliedProb != null ? active.prob - impliedProb : null;
  const ev = hasBook ? active.prob * parsedBook - 1 : null;
  const fullKelly = hasBook && parsedBook > 1 ? (active.prob * parsedBook - 1) / (parsedBook - 1) : 0;
  const halfKelly = Math.max(0, Math.min(0.05, fullKelly * 0.5));

  return (
    <section className="panel" style={{ marginTop: 22 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <span className="eyebrow plain">
          Fair odds &amp; value checker{isAdjusted ? " (adjusted)" : ""}
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {canAdjust && (
            <button
              type="button"
              onClick={() => setShowAdjust((v) => !v)}
              className="mono"
              style={{
                fontSize: 10.5,
                letterSpacing: ".04em",
                textTransform: "uppercase",
                padding: "6px 10px",
                border: `1px solid ${showAdjust || isAdjusted ? "var(--accent)" : "var(--rule-strong)"}`,
                background: isAdjusted ? "var(--accent-dim)" : "var(--paper)",
                color: showAdjust || isAdjusted ? "var(--accent)" : "var(--ink-soft)",
                cursor: "pointer",
              }}
            >
              {showAdjust ? "Hide injury slider" : "Adjust for injuries (±Elo)"}
            </button>
          )}
          <div className="odds-seg" role="group" aria-label="Odds format">
            {(["decimal", "american", "fractional"] as OddsFormat[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFmt(f)}
                className={fmt === f ? "is-active" : undefined}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {showAdjust && canAdjust && (
        <div
          style={{
            marginTop: 14,
            padding: "14px 16px",
            border: "1px solid var(--rule-strong)",
            background: "var(--paper)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
          }}
        >
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
              <label htmlFor="home-elo-slider" className="mono" style={{ fontSize: 11, color: "var(--ink-soft)" }}>
                {homeClub} ({(homeElo ?? 0) + homeDelta})
              </label>
              <span className="mono tnum" style={{ fontSize: 11.5, color: homeDelta > 0 ? "var(--win)" : homeDelta < 0 ? "var(--loss)" : "var(--muted)" }}>
                {homeDelta > 0 ? `+${homeDelta}` : homeDelta} Elo
              </span>
            </div>
            <input
              id="home-elo-slider"
              type="range"
              min={-100}
              max={100}
              step={5}
              value={homeDelta}
              onChange={(e) => setHomeDelta(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--accent)" }}
            />
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
              <label htmlFor="away-elo-slider" className="mono" style={{ fontSize: 11, color: "var(--ink-soft)" }}>
                {awayClub} ({(awayElo ?? 0) + awayDelta})
              </label>
              <span className="mono tnum" style={{ fontSize: 11.5, color: awayDelta > 0 ? "var(--win)" : awayDelta < 0 ? "var(--loss)" : "var(--muted)" }}>
                {awayDelta > 0 ? `+${awayDelta}` : awayDelta} Elo
              </span>
            </div>
            <input
              id="away-elo-slider"
              type="range"
              min={-100}
              max={100}
              step={5}
              value={awayDelta}
              onChange={(e) => setAwayDelta(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--accent)" }}
            />
          </div>
          <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span className="mono" style={{ fontSize: 10.5, color: "var(--muted)" }}>
              Rule of thumb: key starter out ≈ −30 Elo · major injury crisis ≈ −65 Elo · key return ≈ +25 Elo
            </span>
            {isAdjusted && (
              <button
                type="button"
                onClick={() => { setHomeDelta(0); setAwayDelta(0); }}
                className="parlay-clear-btn"
              >
                Reset to model baseline
              </button>
            )}
          </div>
        </div>
      )}

      <p style={{ fontSize: 13.5, color: "var(--ink-soft)", margin: "10px 0 14px" }}>
        Fair odds are simply <span className="mono">1 / probability</span> with zero bookmaker margin. Select an outcome and enter any market price to check mathematical edge and expected value.
      </p>

      <div className="odds-markets">
        {liveMarkets.map((m) => {
          const isSelected = m.id === active.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`odds-market-btn${isSelected ? " is-selected" : ""}`}
            >
              <div className="mono" style={{ fontSize: 10.5, color: "var(--muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: ".04em" }}>
                {m.label}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6 }}>
                <strong className="mono tnum" style={{ fontSize: 17, color: isSelected ? "var(--accent)" : "var(--ink)" }}>
                  {formatOdds(m.prob, fmt)}
                </strong>
                <span className="mono tnum" style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>
                  {(m.prob * 100).toFixed(1)}%
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 16,
          paddingTop: 14,
          borderTop: "1px solid var(--rule)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
          alignItems: "end",
        }}
      >
        <div>
          <label
            htmlFor="bookmaker-odds-input"
            className="mono"
            style={{ display: "block", fontSize: 10.5, letterSpacing: ".05em", color: "var(--muted)", marginBottom: 6 }}
          >
            COMPARE BOOKMAKER DECIMAL ODDS FOR &ldquo;{active.label.toUpperCase()}&rdquo;
          </label>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              id="bookmaker-odds-input"
              type="number"
              step="0.01"
              min="1.02"
              placeholder={`Fair: ${fairDec.toFixed(2)}`}
              value={bookOddsInput}
              onChange={(e) => setBookOddsInput(e.target.value)}
              className="parlay-input tnum"
              style={{ width: 150 }}
            />
            {bookOddsInput && (
              <button
                type="button"
                onClick={() => setBookOddsInput("")}
                className="parlay-clear-btn"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {hasBook && impliedProb != null && edge != null && ev != null ? (
          <div className={`odds-ev-box${ev > 0 ? " is-pos" : ""}`}>
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: ".05em", color: "var(--muted)" }}>IMPLIED / EDGE</div>
              <div className="mono tnum" style={{ fontSize: 14, fontWeight: 600, color: edge >= 0 ? "var(--win)" : "var(--loss)" }}>
                {(impliedProb * 100).toFixed(1)}% ({edge >= 0 ? "+" : ""}{(edge * 100).toFixed(1)}%)
              </div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: ".05em", color: "var(--muted)" }}>EXPECTED VALUE</div>
              <div className="mono tnum" style={{ fontSize: 14, fontWeight: 700, color: ev > 0 ? "var(--win)" : "var(--loss)" }}>
                {ev >= 0 ? "+" : ""}{(ev * 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: ".05em", color: "var(--muted)" }}>HALF-KELLY</div>
              <div className="mono tnum" style={{ fontSize: 14, fontWeight: 600 }}>
                {ev > 0 ? `${(halfKelly * 100).toFixed(2)}%` : "0% (Pass)"}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
            Enter a bookmaker&apos;s decimal price (e.g. <b className="mono tnum" style={{ color: "var(--ink)" }}>{(fairDec * 1.05).toFixed(2)}</b>) to see whether the odds beat the model&apos;s break-even price of <b className="mono tnum" style={{ color: "var(--accent)" }}>{fairDec.toFixed(2)}</b>.
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 14 }}>
        <p className="foot-src" style={{ margin: 0 }}>
          For mathematical comparison only. Model probabilities are estimates and carry uncertainty; positive EV does not guarantee a winning outcome.
        </p>
        {isUpcoming && fixtureId && ["home", "draw", "away", "over25", "btts"].includes(active.id) && (
          <Link
            href={`/tools/parlay/?add=${fixtureId}:${active.id}`}
            className="mono"
            style={{
              fontSize: 11,
              letterSpacing: ".05em",
              textTransform: "uppercase",
              padding: "7px 12px",
              border: "1px solid var(--accent)",
              color: "var(--accent)",
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            + Add &ldquo;{active.label}&rdquo; to parlay →
          </Link>
        )}
      </div>
    </section>
  );
}
