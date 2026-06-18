// frontend/components/RestorationPlanner.tsx

"use client";

import { useState } from "react";
import { 
  Area, AreaChart, CartesianGrid, ResponsiveContainer, 
  Tooltip, XAxis, YAxis 
} from "recharts";
import { AlertCircle, ArrowRight, DollarSign, Leaf, Sparkles, TrendingUp, Navigation } from "lucide-react";

interface RestorationZone {
  name: string;
  urgency: "CRITICAL" | "HIGH" | "MODERATE";
  description: string;
  recommendations: {
    species: string;
    description: string;
    recoveryPerYear: number;
    costPerHectare: number;
    creditsEarned: number;
  }[];
}

export default function RestorationPlanner() {
  const [selectedZone, setSelectedZone] = useState<string>("Sundarbans Mangroves");
  const [simulating, setSimulating] = useState<boolean>(false);
  const [simulated, setSimulated] = useState<boolean>(false);
  const [simProgress, setSimProgress] = useState<number>(0);

  // Blue Carbon Recommendations Database (Dark Theme Aligned)
  const restorationZones: Record<string, RestorationZone> = {
    "Sundarbans Mangroves": {
      name: "Sundarbans Mangroves",
      urgency: "CRITICAL",
      description: "Severe shoreline erosion and cyclonic degradation observed. Requires deep-rooted mangrove stabilization.",
      recommendations: [
        { 
          species: "Red Mangrove (Rhizophora)", 
          description: "High prop roots absorb wave forces, trap soil sediment, and accumulate extensive peat soil stocks.", 
          recoveryPerYear: 18.5, 
          costPerHectare: 24000, 
          creditsEarned: 140 
        },
        { 
          species: "Black Mangrove (Avicennia)", 
          description: "Pneumatophores tolerate high salinity spikes. Establishes fast cover in highly tidal shorelines.", 
          recoveryPerYear: 12.0, 
          costPerHectare: 18000, 
          creditsEarned: 90 
        }
      ]
    },
    "Kenyan Coastal Belt": {
      name: "Kenyan Coastal Belt",
      urgency: "CRITICAL",
      description: "Illegal logging and salt flat dry-outs. Urgently requires active sapling planting campaigns.",
      recommendations: [
        { 
          species: "Grey Mangrove (Ceriops tagal)", 
          description: "Tolerates high soil clay deposits and low water availability. Good initial colonizer.", 
          recoveryPerYear: 14.2, 
          costPerHectare: 15000, 
          creditsEarned: 110 
        }
      ]
    },
    "Florida Everglades": {
      name: "Florida Everglades",
      urgency: "HIGH",
      description: "Salinity intrusion killing native sawgrass. Restoring brackish buffer marshes.",
      recommendations: [
        { 
          species: "Saltmeadow Cordgrass (Spartina)", 
          description: "Fast spreading cordgrass that filters agricultural nutrients and builds organic peat layers.", 
          recoveryPerYear: 8.5, 
          costPerHectare: 12000, 
          creditsEarned: 65 
        }
      ]
    },
    "GBR Seagrass Meadows": {
      name: "GBR Seagrass Meadows",
      urgency: "HIGH",
      description: "Severe maritime anchor scars and agricultural silt runoffs. Restoring underwater meadows.",
      recommendations: [
        { 
          species: "Eelgrass (Zostera marina)", 
          description: "Submerged beds filter pathogens, stabilize coastal sands, and sequester immense particulate organic carbon.", 
          recoveryPerYear: 9.8, 
          costPerHectare: 32000, 
          creditsEarned: 185 
        }
      ]
    }
  };

  const activeZone = restorationZones[selectedZone];

  const handleSimulate = () => {
    setSimulating(true);
    setSimulated(false);
    setSimProgress(0);

    const interval = setInterval(() => {
      setSimProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setSimulating(false);
          setSimulated(true);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const chartData = Array.from({ length: 10 }, (_, i) => {
    const year = 2026 + i;
    const yearIndex = i + 1;
    let recovery = 0;
    activeZone.recommendations.forEach(r => {
      // Simulate growth saturation
      const rate = r.recoveryPerYear * (1 - Math.exp(-0.4 * yearIndex));
      recovery += rate * (simulated ? 1.5 : 1.0); // Boosted recovery if restoration simulated!
    });
    return {
      year: String(year),
      "Offset Sequestration (t)": Math.round(recovery * 100)
    };
  });

  return (
    <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 overflow-hidden">
      
      {/* Left List Pane (Urgency List) */}
      <div className="lg:col-span-4 flex flex-col gap-3.5 overflow-y-auto pr-1">
        <div className="glass-panel rounded-2xl p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-[#00FF9D]">
            <Sparkles size={14} className="animate-pulse" />
            <span className="text-xs font-mono tracking-widest text-slate-500 dark:text-slate-400 uppercase font-bold">AI Planner Engine</span>
          </div>
          <h2 className="text-xs md:text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Restoration Sectors</h2>
        </div>

        {Object.values(restorationZones).map((zone) => {
          const isSelected = selectedZone === zone.name;
          const urgencyColor = zone.urgency === "CRITICAL" ? "text-[#FF4D6D] border-[#FF4D6D30]" 
                             : zone.urgency === "HIGH" ? "text-[#FFB547] border-[#FFB54730]" : "text-[#00E5FF] border-[#00E5FF30]";
          
          return (
            <button
              key={zone.name}
              onClick={() => { setSelectedZone(zone.name); setSimulated(false); }}
              className={`glass-panel hover-scale rounded-2xl p-4 text-left cursor-pointer transition-all border ${
                isSelected 
                  ? "border-[#00FF9D]/40 shadow-[0_0_15px_rgba(0,255,157,0.15)]" 
                  : "border-transparent opacity-85 hover:opacity-100"
              }`}
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-slate-800 dark:text-white tracking-wide">{zone.name}</span>
                <span className={`text-xs font-mono px-1.5 py-0.5 border rounded bg-slate-900/30 font-bold ${urgencyColor}`}>
                  {zone.urgency}
                </span>
              </div>
              <p className="text-xs text-slate-550 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed font-medium">
                {zone.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Right Details Pane (AI Suggests Details) */}
      <div className="lg:col-span-8 flex flex-col gap-3.5 overflow-y-auto pb-4 pr-1">
        
        {/* Recommendation Header */}
        <div className="glass-panel rounded-2xl p-5 space-y-2.5">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-mono tracking-widest text-slate-500 dark:text-slate-400 uppercase font-bold">Target Zone Ecosystem</p>
              <h1 className="text-base font-bold text-slate-800 dark:text-white uppercase leading-tight mt-0.5">{activeZone.name}</h1>
            </div>
            
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#00FF9D] bg-[#00FF9D10] border border-[#00FF9D20] px-3 py-1 rounded-full">
              <Leaf size={11} /> Recommendation Engine
            </div>
          </div>
          <p className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-white/5 pt-2.5 font-medium">
            {activeZone.description}
          </p>
        </div>

        {/* AI Recommendations Spec */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {activeZone.recommendations.map((rec, i) => {
            const costBenefitRatio = (rec.creditsEarned * 120 / rec.costPerHectare).toFixed(1);
            return (
              <div key={i} className="glass-panel rounded-2xl p-4.5 space-y-4">
                <div>
                  <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Plantation Option {i + 1}</span>
                  <span className="text-xs font-bold text-[#00FF9D] block mt-0.5">{rec.species}</span>
                  <p className="text-xs text-slate-550 dark:text-slate-400 mt-2 leading-relaxed min-h-[40px] font-medium">{rec.description}</p>
                </div>

                <div className="border-t border-slate-200 dark:border-white/5 pt-3.5 grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="space-y-0.5">
                    <span className="text-slate-500 flex items-center gap-1"><TrendingUp size={10} className="text-[#00E5FF]" /> Yield/Yr</span>
                    <span className="text-slate-800 dark:text-white font-bold">{rec.recoveryPerYear} t CO₂/ha</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-500 flex items-center gap-1"><DollarSign size={10} className="text-[#FFB547]" /> Seed cost</span>
                    <span className="text-slate-800 dark:text-white font-bold">₹{rec.costPerHectare.toLocaleString()}/ha</span>
                  </div>
                  <div className="space-y-0.5 mt-2.5">
                    <span className="text-slate-500 flex items-center gap-1"><Sparkles size={10} className="text-[#00FF9D]" /> Carbon Credits</span>
                    <span className="text-slate-800 dark:text-white font-bold">+{rec.creditsEarned} CRD/ha</span>
                  </div>
                  <div className="space-y-0.5 mt-2.5">
                    <span className="text-slate-500 flex items-center gap-1"><ArrowRight size={10} className="text-slate-500" /> ROI Ratio</span>
                    <span className="text-[#00FF9D] font-bold text-glow-green">1 : {costBenefitRatio}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 10-year growth projection graph */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/5 pb-3">
            <div className="flex items-center gap-1.5">
              <TrendingUp size={13} className="text-[#00FF9D]" />
              <h2 className="text-xs font-mono font-bold text-slate-800 dark:text-white tracking-widest uppercase">
                10-Year Cumulative Offset Projection (Sectors combined)
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">Growth Curve</span>
          </div>

          <div className="w-full h-44 text-[9px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="offsetGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00FF9D" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#00FF9D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.04)" />
                <XAxis dataKey="year" stroke="#475569" fontSize={9} />
                <YAxis stroke="#475569" fontSize={9} />
                <Tooltip
                  contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: 10 }}
                  itemStyle={{ color: "#00FF9D" }}
                  labelStyle={{ color: "#7BA3C8" }}
                />
                <Area type="monotone" dataKey="Offset Sequestration (t)" stroke="#00FF9D" strokeWidth={1.5} fill="url(#offsetGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          {/* Action Simulation bar */}
          <div className="border-t border-slate-200 dark:border-white/5 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Restoration Simulator</span>
              <p className="text-xs text-slate-400 mt-1 font-medium">
                Simulating reforestation models adjusts the soil absorption forecast curve by factoring in active mangrove root growth speed.
              </p>
            </div>
            
            <div className="shrink-0 flex items-center gap-3">
              {simulating && (
                <div className="w-24 bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#00FF9D] h-full rounded-full transition-all duration-150" style={{ width: `${simProgress}%` }} />
                </div>
              )}
              <button
                onClick={handleSimulate}
                disabled={simulating}
                className={`py-2 px-4 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-all border flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] ${
                  simulated 
                    ? "bg-[#00FF9D]/10 border-[#00FF9D] text-[#00FF9D]"
                    : "bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 border-[#00E5FF]/40 text-[#00E5FF]"
                }`}
              >
                <Navigation size={10} className={simulating ? "animate-spin" : ""} />
                {simulating ? "RUNNING MODEL..." : simulated ? "SIMULATED SUCCESS (+50% YIELD)" : "SIMULATE RESTORATION"}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-slate-200/40 dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 rounded-xl p-3 text-xs font-mono text-slate-500 leading-normal font-medium mt-1">
            <AlertCircle size={12} className="text-[#00E5FF] shrink-0 mt-0.5 animate-pulse" />
            <p>
              Expected carbon offsets are computed utilizing mathematical models of canopy surface area expansion. Real-world returns depend on local sapling mortality ratios and irrigation metrics.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
