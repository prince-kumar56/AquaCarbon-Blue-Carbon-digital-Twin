// frontend/lib/api.ts

import type { Region, BlueCarbonStats, ClimateSimulationResult } from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000";

export async function fetchRegions(): Promise<Region[]> {
  const res = await fetch(`${BASE_URL}/api/blue-carbon/regions`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`fetchRegions: ${res.status}`);
  return res.json();
}

export async function fetchBlueCarbonStats(): Promise<BlueCarbonStats> {
  const res = await fetch(`${BASE_URL}/api/blue-carbon/stats`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`fetchBlueCarbonStats: ${res.status}`);
  return res.json();
}

export async function fetchClimateSimulation(
  tempIncrease: number,
  seaLevelRiseCm: number,
  deforestationRatePct: number
): Promise<ClimateSimulationResult> {
  const res = await fetch(
    `${BASE_URL}/api/blue-carbon/predict?temp_increase=${tempIncrease}&sea_level_rise_cm=${seaLevelRiseCm}&deforestation_rate_pct=${deforestationRatePct}`,
    {
      cache: "no-store",
    }
  );
  if (!res.ok) throw new Error(`fetchClimateSimulation: ${res.status}`);
  return res.json();
}

export async function fetchAiInsights(): Promise<{ insights: string[] }> {
  const res = await fetch(`${BASE_URL}/api/blue-carbon/insights`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`fetchAiInsights: ${res.status}`);
  return res.json();
}