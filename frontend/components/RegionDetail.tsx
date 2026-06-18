// frontend/components/RegionDetail.tsx

"use client";

import type { Region } from "@/lib/types";
import { Leaf, AlertTriangle, ArrowRight, ShieldCheck, Database, Map } from "lucide-react";

export default function RegionDetail({ 
  region, 
  onAnalyze 
}: { 
  region: Region | null; 
  onAnalyze: () => void;
}) {
  if (!region) {
    return (
      <div className="w-full h-full flex items-center justify-center glass-panel rounded-2xl p-8 text-center">
        <div className="space-y-3">
          <Map size={32} className="text-[#00E5FF] animate-pulse mx-auto" />
          <p className="text-sm font-mono text-slate-500 uppercase tracking-widest">
            Select a region from the Global Monitoring Map to inspect telemetry
          </p>
        </div>
      </div>
    );
  }

  // Color classes for risk levels
  const riskColor = {
    LOW: "text-[#00FF9D] border-[#00FF9D30]",
    MEDIUM: "text-[#FFB547] border-[#FFB54730]",
    HIGH: "text-[#FF4D6D] border-[#FF4D6D30]",
    CRITICAL: "text-[#FF4D6D] border-[#FF4D6D50] animate-pulse"
  }[region.risk_level];

  return (
    <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-y-auto lg:overflow-hidden pb-4">
      
      {/* Left Panel: Satellite View Representation */}
      <div className="lg:col-span-6 flex flex-col gap-3.5 min-h-[450px]">
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between flex-1 relative overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-start z-10 shrink-0">
            <div>
              <p className="text-xs font-mono tracking-widest text-slate-500 uppercase font-bold">Spectral Telemetry</p>
              <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase mt-0.5 tracking-wider">
                Multi-Spectral Satellite Imagery
              </h2>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 border rounded-md bg-[#00E5FF10] border-[#00E5FF30] text-[#00E5FF] font-bold uppercase tracking-wider shrink-0">
              Landsat-9 Ingestion
            </span>
          </div>

          {/* Styled GIS Satellite Visual Grid */}
          <div className="flex-1 w-full my-4 rounded-xl border border-slate-350 dark:border-white/5 relative overflow-hidden bg-slate-950 flex items-center justify-center min-h-[280px]">
            {/* GIS Scan lines overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,229,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,229,255,0.06)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
            <div className="absolute top-0 left-0 w-full h-[2px] bg-[#00E5FF]/40 shadow-[0_0_10px_#00E5FF] animate-[scan_3s_linear_infinite]" />

            {/* Stylized vector representation of coastal wetlands */}
            <svg className="w-4/5 h-4/5 text-[#00FF9D]/30" viewBox="0 0 100 100" fill="none" stroke="currentColor">
              {/* Coast outline */}
              <path d="M 10 30 Q 30 25, 45 45 T 70 80 T 90 90" strokeWidth="0.8" strokeDasharray="2 2" className="text-slate-500" />
              {/* Wetlands zones contours */}
              <path d="M 25 35 Q 35 30, 48 50 T 68 85" strokeWidth="1.5" />
              <path d="M 35 38 Q 40 32, 52 52 T 72 82" strokeWidth="1.0" className="text-[#00E5FF]/40" />
              <path d="M 15 25 Q 28 20, 40 40 T 60 70" strokeWidth="0.5" className="text-[#FFB547]/20" />
              {/* Tree/Seagrass cluster icons */}
              <circle cx="48" cy="50" r="1.5" fill="#00FF9D" />
              <circle cx="52" cy="52" r="2.0" fill="#00E5FF" />
              <circle cx="58" cy="65" r="1.2" fill="#00FF9D" />
              <circle cx="68" cy="85" r="2.5" fill="#00FF9D" className="animate-ping" style={{ animationDuration: '3s' }} />
              <circle cx="38" cy="42" r="1.8" fill="#FFB547" />
            </svg>

            <div className="absolute bottom-2.5 right-2.5 z-10 flex flex-col gap-1 font-mono text-[10px] text-slate-400 bg-slate-900/80 p-2 rounded-lg border border-white/5">
              <div>LAT: {region.lat.toFixed(4)}</div>
              <div>LNG: {region.lng.toFixed(4)}</div>
              <div>SPECTRAL: NDVI/EVI</div>
            </div>
          </div>

          <div className="flex justify-between items-center z-10 border-t border-slate-200 dark:border-white/5 pt-3">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">ECOSYSTEM CLASSIFICATION:</span>
            <span className="text-xs font-bold text-[#00FF9D] uppercase flex items-center gap-1">
              <Leaf size={13} /> {region.ecosystem_type}
            </span>
          </div>
        </div>
      </div>

      {/* Right Panel: Detailed Metrics cards */}
      <div className="lg:col-span-6 flex flex-col gap-3.5 overflow-y-auto pr-1">
        
        {/* Core Description Card */}
        <div className="glass-panel hover-scale rounded-2xl p-5 space-y-3">
          <p className="text-xs font-mono tracking-widest text-slate-500 uppercase font-bold">Region Profile</p>
          <h1 className="text-lg font-bold text-slate-800 dark:text-white uppercase tracking-wide leading-none">{region.name}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            {region.description}
          </p>
        </div>

        {/* Stats breakdown */}
        <div className="grid grid-cols-2 gap-3.5">
          {/* Carbon stock */}
          <div className="glass-panel hover-scale rounded-2xl p-4.5 flex flex-col justify-between min-h-[110px]">
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">Carbon Soil Stock</span>
            <div className="mt-2.5">
              <span className="text-lg font-black text-[#00E5FF] font-data block text-glow-cyan">
                {(region.carbon_stored_tons / 1000000).toFixed(2)}M T
              </span>
              <span className="text-xs text-slate-450 font-medium mt-1 block">Total CO₂e bound</span>
            </div>
          </div>

          {/* Area coverage */}
          <div className="glass-panel hover-scale rounded-2xl p-4.5 flex flex-col justify-between min-h-[110px]">
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">Cover Canopy</span>
            <div className="mt-2.5">
              <span className="text-lg font-black text-slate-800 dark:text-white font-data block">
                {region.area_hectares.toLocaleString()} Ha
              </span>
              <span className="text-xs text-slate-450 font-medium mt-1 block">Hectares Monitored</span>
            </div>
          </div>

          {/* Health Index */}
          <div className="glass-panel hover-scale rounded-2xl p-4.5 flex flex-col justify-between min-h-[110px]">
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">Vegetation Health Index</span>
            <div className="mt-2.5">
              <span className="text-lg font-black text-[#00FF9D] font-data block text-glow-green">
                {region.vegetation_health}%
              </span>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div 
                  className="bg-[#00FF9D] h-full rounded-full" 
                  style={{ width: `${region.vegetation_health}%` }} 
                />
              </div>
            </div>
          </div>

          {/* Risk Level */}
          <div className="glass-panel hover-scale rounded-2xl p-4.5 flex flex-col justify-between min-h-[110px]">
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest font-bold">Threat Index</span>
            <div className="mt-2.5 flex items-center justify-between">
              <span className={`text-sm md:text-base font-bold font-mono border rounded bg-slate-900/30 px-2 py-0.5 ${riskColor}`}>
                {region.risk_level}
              </span>
              {region.risk_level !== "LOW" ? (
                <AlertTriangle size={16} className="text-[#FFB547] animate-pulse" />
              ) : (
                <ShieldCheck size={16} className="text-[#00FF9D]" />
              )}
            </div>
          </div>
        </div>

        {/* Database telemetry status */}
        <div className="glass-panel rounded-2xl p-4.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-slate-450">
            <Database size={12} className="text-[#00E5FF]" />
            <span className="text-xs font-mono font-bold tracking-widest text-slate-500 uppercase">Blue Database Records</span>
          </div>
          <div className="font-mono text-xs text-[#00E5FF] space-y-1 bg-slate-200/50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-300 dark:border-white/5">
            <div>&gt; [SAT] Sentinel-2 Orthoimage linked successfully</div>
            <div>&gt; [GIS] Blue carbon layers projected (WGS 84 / Pseudo-Mercator)</div>
            <div>&gt; [NODE] Seagrass/Mangrove ocean float arrays connected</div>
          </div>
        </div>

        {/* Analyze button action */}
        <div>
          <button
            onClick={onAnalyze}
            className="w-full py-3 bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 active:bg-[#00E5FF]/30 border border-[#00E5FF]/50 hover:border-[#00E5FF] text-[#00E5FF] font-mono font-bold text-xs tracking-widest rounded-xl transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.08)] flex items-center justify-center gap-2 group hover:scale-[1.01]"
          >
            ANALYZE DEGRADATION CHANGES 
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>

      </div>

    </div>
  );
}
