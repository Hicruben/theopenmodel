import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface UclStandingRow {
  pos: number;
  id: number;
  name: string;
  fullName: string;
  tla: string;
  crest: string;
  played: number;
  won: number;
  draw: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  form: string;
  elo: number;
}

export interface UclTeamRef {
  id: number;
  name: string;
  fullName: string;
  crest: string;
  elo: number;
}

export interface UclMatch {
  id: number;
  date: string;
  stage: string;
  matchday: number | null;
  status: string;
  home: UclTeamRef;
  away: UclTeamRef;
  score: { h: number; a: number } | null;
}

export interface UclDataset {
  updated: string;
  season: number;
  standings: UclStandingRow[];
  matches: UclMatch[];
}

export function uclData(): UclDataset | null {
  const p = join(process.cwd(), "data", "ucl-2026.json");
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, "utf8")) as UclDataset;
  } catch {
    return null;
  }
}

/**
 * Simple Elo-power title share among remaining contenders (top 24 or active clubs),
 * giving a transparent baseline Champions League supercomputer ranking.
 */
export function uclTitleShares(standings: UclStandingRow[]): Map<number, number> {
  const contenders = standings.filter((s) => s.pos <= 24);
  if (!contenders.length) return new Map();
  // Softmax over Elo scaled by 95 pts (matches tournament knockout sensitivity)
  const maxElo = Math.max(...contenders.map((c) => c.elo));
  const weights = contenders.map((c) => {
    const posBonus = c.pos <= 8 ? 1.28 : 1.0; // top 8 skip the knockout play-off round
    return { id: c.id, w: Math.exp((c.elo - maxElo) / 95) * posBonus };
  });
  const total = weights.reduce((s, x) => s + x.w, 0);
  return new Map(weights.map((x) => [x.id, x.w / total]));
}

function slugPart(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ø/gi, "o")
    .replace(/ł/gi, "l")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function uclSlug(m: UclMatch): string {
  return `${slugPart(m.home.name)}-vs-${slugPart(m.away.name)}-${m.date.slice(0, 10)}`;
}

export function uclAllMatches(): (UclMatch & { slug: string })[] {
  const data = uclData();
  if (!data) return [];
  return data.matches.map((m) => ({ ...m, slug: uclSlug(m) }));
}

export function uclMatchBySlug(slug: string): (UclMatch & { slug: string }) | undefined {
  return uclAllMatches().find((m) => m.slug === slug);
}
