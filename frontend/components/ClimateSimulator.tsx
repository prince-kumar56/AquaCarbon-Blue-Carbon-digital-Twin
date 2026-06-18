// frontend/components/ClimateSimulator.tsx

"use client";

import { useEffect, useState } from "react";
import { fetchClimateSimulation } from "@/lib/api";
import { 
  Area, AreaChart, CartesianGrid, ResponsiveContainer, 
  Tooltip, XAxis, YAxis 
} from "recharts";
import { Sliders, Sparkles, Thermometer, ShieldAlert, Waves, AlertTriangle } from "lucide-react";

export default function ClimateSimulator({ baseCarbon }: { baseCarbon: number }) {
  const [temp, setTemp] = useState<number>(1.5);
  const [seaLevel, setSeaLevel] = useState<number>(20);
  const [deforest, setDeforest] = useState<number>(5);

  const [futureCarbon, setFutureCarbon] = useState<number>(baseCarbon);
  const [floodRisk, setFloodRisk] = useState<number>(25);
  const [habitatLoss, setHabitatLoss] = useState<number>(18);
  const [loading, setLoading] = useState<boolean>(false);

  // Trigger API prediction logic on slider changes
  useEffect(() => {
    setLoading(true);
    const delayDebounce = setTimeout(() => {
      fetchClimateSimulation(temp, seaLevel, deforest)
        .then((res) => {
          setFutureCarbon(res.future_carbon_storage);
          setFloodRisk(res.flood_risk);
          setHabitatLoss(res.habitat_loss);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Simulation error:", err);
          setLoading(false);
        });
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [temp, seaLevel, deforest]);

  // Generate Recharts projection curve based on remaining carbon percentage
  const remainingRatio = futureCarbon / (baseCarbon || 77100000);
  const chartData = Array.from({ length: 13 }, (_, i) => {
    const year = 2026 + i * 2;
    const yearIndex = i / 12; // 0 to 1
    // Exponential decay interpolation matching target values
    const decay = 1.0 - (1.0 - remainingRatio) * (1 - Math.exp(-3 * yearIndex)) / (1 - Math.exp(-3));
    return {
      year: String(year),
      "Projected Carbon (M t)": Math.round((baseCarbon * decay) / 10000) / 100
    };
  });

  return (
    <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 overflow-hidden">
      
      {/* Left Column: Interactive Sliders Controls */}
      <div className="lg:col-span-5 flex flex-col gap-3.5 overflow-y-auto pr-1">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-1.5 text-[#00E5FF] text-glow-cyan">
            <Sparkles size={14} className="animate-pulse" />
            <span className="text-[10px] font-mono tracking-widest text-slate-500 dark:text-slate-400 uppercase font-bold">Predictive Model Workspace</span>
          </div>
          <h2 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Future Climate Simulator
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Manipulate core climate drivers to project blue carbon capacity decay, coastal flood vulnerability levels, and biodiversity loss up to Year 2050.
          </p>
        </div>

        {/* Temperature slider */}
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-500 flex items-center gap-1.5 font-bold uppercase"><Thermometer size={12} className="text-[#FF4D6D]" /> Temperature Rise</span>
            <span className="text-[#FF4D6D] font-bold">+{temp.toFixed(1)}°C</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="4.0"
            step="0.1"
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[8px] font-mono text-slate-500">
            <span>+0.5°C (COP21 TARGET)</span>
            <span>+4.0°C (EXTREME DECAY)</span>
          </div>
        </div>

        {/* Sea Level Rise slider */}
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-500 flex items-center gap-1.5 font-bold uppercase"><Waves size={12} className="text-[#00E5FF]" /> Sea Level Rise</span>
            <span className="text-[#00E5FF] font-bold">+{seaLevel} cm</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={seaLevel}
            onChange={(e) => setSeaLevel(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[8px] font-mono text-slate-500">
            <span>0 cm (STABLE TIDE)</span>
            <span>100 cm (ESTUARY INUNDATION)</span>
          </div>
        </div>

        {/* Deforestation Rate slider */}
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-500 flex items-center gap-1.5 font-bold uppercase"><ShieldAlert size={12} className="text-[#FFB547]" /> Deforestation Rate</span>
            <span className="text-[#FFB547] font-bold">{deforest}% / year</span>
          </div>
          <input
            type="range"
            min="0"
            max="50"
            step="1"
            value={deforest}
            onChange={(e) => setDeforest(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[8px] font-mono text-slate-500">
            <span>0% (ZERO LOGGING)</span>
            <span>50% (CRITICAL HABITAT SHRINK)</span>
          </div>
        </div>
      </div>

      {/* Right Column: Outcomes & Projection Charts */}
      <div className="lg:col-span-7 flex flex-col gap-3.5 overflow-y-auto pb-4 pr-1">
        
        {/* Statistics Outcomes row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Carbon remaining */}
          <div className="glass-panel rounded-2xl p-4.5 flex flex-col justify-between min-h-[110px]">
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest font-bold">Future Carbon Stock</span>
            <div className="mt-2.5">
              <span className={`text-lg font-black font-data block transition-all ${loading ? 'opacity-50' : 'text-[#00FF9D]'}`}>
                {(futureCarbon / 1000000).toFixed(2)}M T
              </span>
              <span className="text-[9px] text-slate-400 font-medium mt-1 block">Tons carbon retained</span>
            </div>
          </div>

          {/* Flood Risk */}
          <div className="glass-panel rounded-2xl p-4.5 flex flex-col justify-between min-h-[110px]">
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest font-bold">Coastal Flood Risk</span>
            <div className="mt-2.5">
              <span className={`text-lg font-black font-data block transition-all ${loading ? 'opacity-50' : 'text-[#FFB547]'}`}>
                {floodRisk}%
              </span>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full mt-2.5 overflow-hidden">
                <div className="bg-[#FFB547] h-full rounded-full" style={{ width: `${floodRisk}%` }} />
              </div>
            </div>
          </div>

          {/* Habitat Loss */}
          <div className="glass-panel rounded-2xl p-4.5 flex flex-col justify-between min-h-[110px]">
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest font-bold">Marine Habitat Loss</span>
            <div className="mt-2.5">
              <span className={`text-lg font-black font-data block transition-all ${loading ? 'opacity-50' : 'text-[#FF4D6D]'}`}>
                {habitatLoss}%
              </span>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full mt-2.5 overflow-hidden">
                <div className="bg-[#FF4D6D] h-full rounded-full" style={{ width: `${habitatLoss}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Projection Chart */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/5 pb-3">
            <div className="flex items-center gap-1.5">
              <AlertTriangle size={13} className="text-[#FF4D6D]" />
              <h2 className="text-[10px] font-mono font-bold text-slate-850 dark:text-white tracking-widest uppercase">
                Carbon Storage Projections (2026 - 2050)
              </h2>
            </div>
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Model Run</span>
          </div>

          <div className="w-full h-48 text-[9px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="simCarbonGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF4D6D" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#FF4D6D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.04)" />
                <XAxis dataKey="year" stroke="#475569" fontSize={9} />
                <YAxis stroke="#475569" fontSize={9} />
                <Tooltip
                  contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: 10 }}
                  itemStyle={{ color: "#FF4D6D" }}
                  labelStyle={{ color: "#7BA3C8" }}
                />
                <Area type="monotone" dataKey="Projected Carbon (M t)" stroke="#FF4D6D" strokeWidth={1.5} fill="url(#simCarbonGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
