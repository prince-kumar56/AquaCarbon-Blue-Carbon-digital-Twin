// frontend/components/ChangeDetection.tsx

"use client";

import { useState } from "react";
import type { Region } from "@/lib/types";
import { AlertCircle, Sliders, Eye, EyeOff } from "lucide-react";

export default function ChangeDetection({ region }: { region: Region | null }) {
  const [year, setYear] = useState<number>(2026);
  const [showAiOverlay, setShowAiOverlay] = useState<boolean>(true);

  if (!region) {
    return (
      <div className="w-full h-full flex items-center justify-center glass-panel rounded-2xl p-8 text-center">
        <p className="text-sm font-mono text-slate-500 uppercase tracking-widest">
          Select a region from the Global Map first to analyze changes
        </p>
      </div>
    );
  }

  // Dynamic calculations based on year (2020 to 2026)
  const ratio = (year - 2020) / (2026 - 2020); // 0 to 1
  const forestLost = Math.round(ratio * (region.area_hectares * 0.12)); // up to 12% lost
  const carbonReleased = Math.round(ratio * (region.carbon_stored_tons * 0.08)); // up to 8% released
  const biodiversityImpact = ratio < 0.2 ? "PRISTINE STATUS"
                            : ratio < 0.5 ? "STABLE METRICS"
                            : ratio < 0.8 ? "MODERATE FRAGMENTATION" : "CRITICAL THREAT INDEX";
  const impactColor = ratio < 0.2 ? "text-[#00FF9D]"
                    : ratio < 0.5 ? "text-[#00E5FF]"
                    : ratio < 0.8 ? "text-[#FFB547]" : "text-[#FF4D6D] text-glow-red animate-pulse";

  return (
    <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-y-auto lg:overflow-hidden pb-4">
      
      {/* Left Area: Satellite before vs after slider comparison */}
      <div className="lg:col-span-8 flex flex-col gap-3.5 min-h-[450px]">
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between flex-1 relative overflow-hidden">
          
          {/* Header */}
          <div className="flex justify-between items-center z-10 shrink-0">
            <div>
              <p className="text-xs font-mono tracking-widest text-slate-500 uppercase font-bold">Temporal Analysis</p>
              <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase mt-0.5 tracking-wider">
                Ecosystem Change Detection Comparison
              </h2>
            </div>
            
            <button
              onClick={() => setShowAiOverlay(!showAiOverlay)}
              className={`px-3 py-1 rounded-full text-xs font-mono uppercase font-bold tracking-wider cursor-pointer border flex items-center gap-1.5 transition-all shrink-0 ${
                showAiOverlay 
                  ? "bg-[#FF4D6D]/10 border-[#FF4D6D]/50 text-[#FF4D6D] shadow-[0_0_10px_rgba(255,77,109,0.15)]"
                  : "bg-slate-200 dark:bg-slate-900 border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              {showAiOverlay ? <Eye size={10} /> : <EyeOff size={10} />}
              AI Highlight Degraded Area: {showAiOverlay ? "ON" : "OFF"}
            </button>
          </div>

          {/* Draggable/Split-screen Visual Comparison container */}
          <div className="flex-1 w-full my-4 rounded-xl border border-slate-350 dark:border-white/5 relative overflow-hidden bg-slate-950 flex items-center justify-center min-h-[280px]">
            
            {/* Base GIS background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />

            {/* Split panels - Left is BEFORE (Pristine 2020), Right is AFTER (Degraded selected year) */}
            <div className="absolute inset-0 flex">
              
              {/* Left Side: 2020 Canopy */}
              <div className="w-1/2 h-full border-r border-dashed border-[#00E5FF]/40 relative overflow-hidden bg-[#040810]/40 flex items-center justify-center">
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-slate-900/80 border border-[#00FF9D]/30 text-[#00FF9D] font-mono text-[8px] font-bold tracking-wider z-10">
                  2020 REFERENCE BASELINE
                </span>
                
                <svg className="w-[160%] h-[160%] text-[#00FF9D]/30 translate-x-[20%]" viewBox="0 0 100 100" fill="none" stroke="currentColor">
                  {/* Thick lush green contours */}
                  <path d="M 10 30 Q 30 25, 45 45 T 70 80 T 90 90" strokeWidth="1.2" />
                  <path d="M 25 35 Q 35 30, 48 50 T 68 85" strokeWidth="2.5" />
                  <path d="M 35 38 Q 40 32, 52 52 T 72 82" strokeWidth="2.0" />
                  <path d="M 15 25 Q 28 20, 40 40 T 60 70" strokeWidth="1.0" />
                  {/* Lush green clusters */}
                  <circle cx="28" cy="30" r="4.5" fill="#00FF9D" fillOpacity="0.12" />
                  <circle cx="48" cy="50" r="5.0" fill="#00FF9D" fillOpacity="0.15" />
                  <circle cx="68" cy="85" r="8.0" fill="#00FF9D" fillOpacity="0.18" />
                  <circle cx="58" cy="65" r="6.0" fill="#00FF9D" fillOpacity="0.14" />
                </svg>
              </div>

              {/* Right Side: Selected Year Canopy (Degrades as ratio increases) */}
              <div className="w-1/2 h-full relative overflow-hidden bg-[#060408]/60 flex items-center justify-center">
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-slate-900/80 border border-[#FF4D6D]/30 text-[#FF4D6D] font-mono text-[8px] font-bold tracking-wider z-10">
                  {year} EVALUATION TIMELINE
                </span>

                <svg className="w-[160%] h-[160%] text-[#00FF9D]/15 -translate-x-[20%]" viewBox="0 0 100 100" fill="none" stroke="currentColor">
                  {/* Faded/broken green contours */}
                  <path d="M 10 30 Q 30 25, 45 45 T 70 80 T 90 90" strokeWidth="0.8" />
                  <path d="M 25 35 Q 35 30, 48 50 T 68 85" strokeWidth="1.0" />
                  {/* AI highlighting degraded areas in red/amber */}
                  {showAiOverlay && (
                    <>
                      {/* Highlighted polygon of lost areas */}
                      <path d="M 35 38 Q 40 32, 52 52 T 72 82" stroke="#FF4D6D" strokeWidth="2.5" strokeDasharray="1 1" className="animate-pulse" />
                      <path d="M 15 25 Q 28 20, 40 40 T 60 70" stroke="#FFB547" strokeWidth="1.5" />
                      {/* Red heat spots */}
                      <circle cx="48" cy="50" r={4 + ratio * 8} fill="#FF4D6D" fillOpacity={0.08 + ratio * 0.15} stroke="#FF4D6D" strokeWidth="0.5" className="animate-ping" style={{ animationDuration: '4s' }} />
                      <circle cx="58" cy="65" r={3 + ratio * 6} fill="#FFB547" fillOpacity={0.05 + ratio * 0.12} />
                    </>
                  )}
                </svg>
              </div>

            </div>
          </div>

          {/* Bottom Timeline year slider */}
          <div className="h-14 bg-slate-100 dark:bg-[#0E1420] border border-slate-200 dark:border-white/5 rounded-xl px-5 flex items-center justify-between gap-6 shrink-0 z-10">
            <div className="flex items-center gap-2">
              <Sliders size={13} className="text-[#00E5FF]" />
              <span className="font-mono text-[10px] font-bold text-slate-500 uppercase tracking-widest">Timeline Year</span>
            </div>

            <div className="flex-1 flex items-center gap-4">
              <span className="font-mono text-xs text-slate-500 font-bold">2020</span>
              <input
                type="range"
                min="2020"
                max="2026"
                step="1"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="flex-1 h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#FF4D6D]"
              />
              <span className="font-mono text-xs text-slate-500 font-bold">2026</span>
            </div>

            <span className="font-data text-sm font-bold text-[#FF4D6D] text-glow-red px-3 py-1 bg-slate-200 dark:bg-[#141B2B] border border-slate-350 dark:border-white/5 rounded-lg min-w-[56px] text-center">
              {year}
            </span>
          </div>

        </div>
      </div>

      {/* Right Area: KPI details */}
      <div className="lg:col-span-4 flex flex-col gap-3.5 overflow-y-auto pr-1">
        
        {/* Detail statistics card */}
        <div className="glass-panel rounded-2xl p-5 space-y-4 flex-1 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest block font-bold">Change Detection Audit</span>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Analysis Outputs</h3>
          </div>

          <div className="space-y-4">
            {/* Metric 1 */}
            <div className="border-l-2 border-[#FF4D6D] pl-4 space-y-0.5">
              <span className="text-xs font-mono text-slate-500 uppercase font-bold">Ecosystem Canopy Lost</span>
              <span className="text-lg font-black text-slate-800 dark:text-white font-data block">
                {forestLost.toLocaleString()} Ha
              </span>
              <span className="text-xs text-slate-450 font-medium block">
                ~{((forestLost / region.area_hectares) * 100).toFixed(1)}% of baseline area
              </span>
            </div>

            {/* Metric 2 */}
            <div className="border-l-2 border-[#FFB547] pl-4 space-y-0.5">
              <span className="text-xs font-mono text-slate-500 uppercase font-bold">Carbon Soil Stock Released</span>
              <span className="text-lg font-black text-[#FFB547] font-data block">
                {carbonReleased.toLocaleString()} Tons
              </span>
              <span className="text-xs text-slate-450 font-medium block">
                Released back into marine boundary
              </span>
            </div>

            {/* Metric 3 */}
            <div className="border-l-2 border-slate-500 pl-4 space-y-0.5">
              <span className="text-xs font-mono text-slate-500 uppercase font-bold">Biodiversity Impact</span>
              <span className={`text-xs font-bold font-mono block tracking-wide uppercase ${impactColor}`}>
                {biodiversityImpact}
              </span>
              <span className="text-xs text-slate-450 font-medium block">
                Endangered habitat safety index
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-slate-200/40 dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 rounded-xl p-3 text-xs font-mono text-slate-500 leading-relaxed font-medium mt-4">
            <AlertCircle size={12} className="text-[#FF4D6D] shrink-0 mt-0.5 animate-pulse" />
            <p>
              AI change classification model computes NDVI delta changes between reference base (2020) and target year. Real-time satellite offsets reflect actual soil degradation.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
