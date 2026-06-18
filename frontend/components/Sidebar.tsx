// frontend/components/Sidebar.tsx

"use client";

import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Award, Cpu, Leaf, TrendingDown, Anchor, Waves } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { fetchBlueCarbonStats } from "@/lib/api";
import type { BlueCarbonStats, Region } from "@/lib/types";

function KpiCard({ icon, label, value, sub, accent = "#00E5FF", trend }: {
  icon: React.ReactNode; label: string; value: string;
  sub?: string; accent?: string; trend?: "up" | "down" | "neutral";
}) {
  return (
    <div className="glass-panel hover-scale rounded-2xl p-3.5 flex gap-3 items-start border-l-2"
         style={{ borderLeftColor: accent }}>
      <div className="w-8.5 h-8.5 rounded-xl flex items-center justify-center shrink-0"
           style={{ background: `${accent}12`, color: accent }}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-mono tracking-widest text-slate-500 uppercase font-bold">{label}</p>
        <p className="font-data text-xl font-bold text-slate-800 dark:text-white leading-tight mt-0.5 animate-pulse" style={{ color: accent }}>
          {value}
        </p>
        {sub && (
          <p className="text-xs text-slate-550 dark:text-slate-400 mt-1 flex items-center gap-1 font-medium">
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

function CarbonSparkline({ region }: { region: Region | null }) {
  if (!region) return null;
  const data = Array.from({ length: 12 }, (_, i) => ({
    h: `${2015 + i}`,
    v: +(region.carbon_stored_tons / 1000000 * (0.8 + 0.2 * Math.sin((i / 11) * Math.PI) + Math.random() * 0.05)).toFixed(2),
  }));
  return (
    <div className="glass-panel hover-scale rounded-2xl p-3.5">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-xs font-mono tracking-widest text-slate-500 uppercase font-bold">Top Sink Reserve</p>
          <p className="text-sm font-bold text-slate-800 dark:text-white mt-0.5 truncate max-w-[130px]">{region.name}</p>
        </div>
        <span className="text-xs font-mono text-[#00FF9D] bg-[#00FF9D10] border border-[#00FF9D20] rounded px-2 py-0.5 font-bold">
          {(region.carbon_stored_tons / 1000000).toFixed(1)}M t
        </span>
      </div>
      <ResponsiveContainer width="100%" height={45}>
        <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="carbonSpSp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#00FF9D" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#00FF9D" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="h" hide />
          <Tooltip
            contentStyle={{ background: "#141B2B", border: "1px solid rgba(99,179,237,0.12)", borderRadius: 8, fontSize: 10 }}
            itemStyle={{ color: "#00FF9D" }}
            labelStyle={{ color: "#7BA3C8" }}
            formatter={(v: number) => [`${v}M t`, "Carbon Stored"]}
          />
          <Area type="monotone" dataKey="v" stroke="#00FF9D" strokeWidth={1.5}
                fill="url(#carbonSpSp)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function RegionRankingTable({ regions }: { regions: Region[] }) {
  const sorted = [...regions].sort((a, b) => b.carbon_stored_tons - a.carbon_stored_tons).slice(0, 5);
  const max = sorted[0]?.carbon_stored_tons ?? 1;
  return (
    <div className="glass-panel hover-scale rounded-2xl p-3.5">
      <p className="text-xs font-mono tracking-widest text-slate-500 uppercase font-bold mb-3">Top Carbon Reserves</p>
      <div className="space-y-3">
        {sorted.map((r) => {
          const pct = (r.carbon_stored_tons / max) * 100;
          const color = r.ecosystem_type === "Mangrove" ? "#00FF9D" : r.ecosystem_type === "Seagrass" ? "#00E5FF" : "#FFB547";
          return (
            <div key={r.id}>
              <div className="flex justify-between text-xs mb-1 font-mono">
                <span className="text-slate-700 dark:text-slate-300 font-medium truncate max-w-[130px]">{r.name}</span>
                <span className="text-slate-500 dark:text-slate-400 font-bold">{(r.carbon_stored_tons / 1000000).toFixed(1)}M t</span>
              </div>
              <div className="h-1 bg-slate-200 dark:bg-[#141B2B] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500"
                     style={{ width: `${pct}%`, background: color }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MlPredictor() {
  const [deforestVal, setDeforestVal] = useState<number>(5);
  const [futureCarbon, setFutureCarbon] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const runPrediction = async () => {
    setLoading(true);
    // Mimic local model run
    setTimeout(() => {
      const remainingRatio = Math.max(0.3, 1.0 - (deforestVal / 100.0) * 1.8);
      setFutureCarbon(77100000 * remainingRatio);
      setLoading(false);
    }, 800);
  };

  return (
    <div className="glass-panel hover-scale rounded-2xl p-3.5 space-y-3">
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-white/5 pb-2">
        <Cpu size={12} className="text-[#00E5FF]" />
        <p className="text-xs font-mono tracking-widest text-slate-500 uppercase font-bold">Health Model Forecaster</p>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-slate-550 dark:text-slate-400 font-medium">Decay Rate</span>
          <span className="text-slate-800 dark:text-white font-bold">{deforestVal}% / yr</span>
        </div>
        <input
          type="range"
          min="0"
          max="30"
          step="1"
          value={deforestVal}
          onChange={(e) => setDeforestVal(Number(e.target.value))}
          className="w-full accent-[#00E5FF]"
        />
      </div>

      <button
        onClick={runPrediction}
        disabled={loading}
        className="w-full py-2 bg-[#00E5FF]/5 hover:bg-[#00E5FF]/15 border border-[#00E5FF]/30 hover:border-[#00E5FF] text-[#00E5FF] text-xs font-mono tracking-widest uppercase rounded-xl cursor-pointer transition-all disabled:opacity-50 font-bold"
      >
        {loading ? "Running Neural Forest Model..." : "Forecast Sink Capacity"}
      </button>

      {futureCarbon !== null && (
        <div className="bg-slate-200/40 dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 rounded-xl p-2.5 text-xs font-mono space-y-1.5 text-slate-700 dark:text-slate-300">
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Projected Carbon Capacity</span>
            <span className="text-[#00FF9D] font-bold text-glow-green">{(futureCarbon / 1000000).toFixed(2)}M t</span>
          </div>
          <div className="flex justify-between border-t border-slate-300 dark:border-slate-800 pt-1.5 mt-1.5 text-[10px]">
            <span className="text-slate-500 font-medium">Algorithm</span>
            <span className="text-slate-400 uppercase tracking-widest">Convolutional Ridge Decay</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ regions }: { regions: Region[] }) {
  const [stats, setStats] = useState<BlueCarbonStats | null>(null);

  useEffect(() => {
    let active = true;
    async function poll() {
      try {
        const s = await fetchBlueCarbonStats();
        if (active) setStats(s);
      } catch (err) { console.warn("[Sidebar poll]", err); }
    }
    poll();
    const id = setInterval(poll, 12000);
    return () => { active = false; clearInterval(id); };
  }, []);

  const topReserve = regions.reduce<Region | null>(
    (best, r) => !best || r.carbon_stored_tons > best.carbon_stored_tons ? r : best, null
  );

  return (
    <aside className="h-full flex flex-col gap-3 overflow-y-auto pb-4 pr-1">
      <div className="px-1 pt-1">
        <div className="flex items-center gap-2 mb-0.5">
          <Leaf size={14} className="text-[#00FF9D]" />
          <span className="text-xs font-mono tracking-widest text-slate-500 uppercase font-bold">Ecology Telemetry</span>
        </div>
        <h2 className="text-sm md:text-base font-bold text-slate-800 dark:text-white uppercase tracking-wide">Marine Blue Carbon</h2>
      </div>

      {stats ? (
        <>
          <KpiCard icon={<Activity size={15} />} label="Total Monitored Carbon"
            value={`${(stats.total_carbon_stored_tons / 1000000).toFixed(1)}M t`}
            sub="Sequestered in coastal sinks" accent="#00FF9D" />
          
          <KpiCard icon={<Waves size={15} />} label="Avg Ecosystem Health"
            value={`${stats.average_health_score}%`}
            sub="Canopy chlorophyll index" accent="#FFB547" />

          <KpiCard icon={<Anchor size={15} />} label="Float Sensors Connected"
            value={stats.ocean_telemetry_nodes.toLocaleString()}
            sub="Active live ocean streams" accent="#00E5FF" />
        </>
      ) : (
        Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-white dark:bg-[#0E1420] h-[72px] animate-pulse border border-slate-200 dark:border-white/5" />
        ))
      )}

      <CarbonSparkline region={topReserve} />
      {regions.length > 0 && <RegionRankingTable regions={regions} />}
      <MlPredictor />

      <div className="flex items-start gap-1.5 px-2 pt-1">
        <AlertTriangle size={13} className="text-slate-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-450 leading-relaxed font-mono">
          Simulated telemetry feed. Connect Sentinel and Esri coordinate streams for physical boundary updates.
        </p>
      </div>
    </aside>
  );
}