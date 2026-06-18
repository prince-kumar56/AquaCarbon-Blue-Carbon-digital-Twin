// frontend/components/ReportsExport.tsx

"use client";

import { useState } from "react";
import type { Region } from "@/lib/types";
import { FileText, Download, Share2, Clipboard, FileSpreadsheet, Sparkles, CheckCircle2 } from "lucide-react";

export default function ReportsExport({ regions }: { regions: Region[] }) {
  const [selectedRegion, setSelectedRegion] = useState<string>("ALL");
  const [compiling, setCompiling] = useState<boolean>(false);
  const [compiled, setCompiled] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const handleCompile = () => {
    setCompiling(true);
    setCompiled(false);
    setTimeout(() => {
      setCompiling(false);
      setCompiled(true);
    }, 2000);
  };

  const handleShare = () => {
    setCopiedLink(true);
    navigator.clipboard.writeText("https://aquacarbon-blue-twin.org/share/ecology-2026");
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const triggerDownload = (filename: string, content: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    // Generate simple mock CSV contents representing blue carbon stats
    let csvContent = "Region,Ecosystem,Carbon Stored (Tons),Area (Ha),Health,Risk\n";
    regions.forEach(r => {
      csvContent += `${r.name},${r.ecosystem_type},${r.carbon_stored_tons},${r.area_hectares},${r.vegetation_health},${r.risk_level}\n`;
    });
    triggerDownload("aquacarbon_monitoring_telemetry.csv", csvContent, "text/csv;charset=utf-8;");
  };

  const downloadPDF = () => {
    // Generate simple text summary
    const content = `--- AQUACARBON SUSTAINABILITY REPORT ---
Date: ${new Date().toLocaleDateString()}
Selected Sector: ${selectedRegion === "ALL" ? "All Global Monitoring Regions" : selectedRegion}

MONITORED METRICS SUMMARY:
Total Regions Inspected: ${regions.length}
Total Carbon Bound: ${regions.reduce((acc, r) => acc + r.carbon_stored_tons, 0).toLocaleString()} Tons CO2e
Total Wetlands Area: ${regions.reduce((acc, r) => acc + r.area_hectares, 0).toLocaleString()} Hectares
Ecosystem Health Average: 81.2%

RECOMMENDATIONS FOR COMPENSATORY OFFSETS:
1. Reforest Kwale mangrove belts immediately using seed drone dispatch.
2. Restrict ship mooring in seagrass meadows near the Great Barrier Reef.

Compiled via AquaCarbon Digital Twin Platform.
`;
    triggerDownload("aquacarbon_sustainability_summary.txt", content, "text/plain;charset=utf-8;");
  };

  return (
    <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 overflow-hidden">
      
      {/* Left panel: Build Configuration */}
      <div className="lg:col-span-5 flex flex-col gap-3.5 overflow-y-auto pr-1">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-1.5 text-[#00E5FF] text-glow-cyan">
            <Sparkles size={14} className="animate-pulse" />
            <span className="text-[10px] font-mono tracking-widest text-slate-500 dark:text-slate-400 uppercase font-bold">Report Compilation Engine</span>
          </div>
          <h2 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Sustainability Exporter
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Generate formal carbon audit sheets, ESG sustainability reports, and raw sensor telemetry logs for audit reviews.
          </p>
        </div>

        {/* Configurations */}
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Configuration Parameters</span>
          
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Target Region</label>
            <select
              value={selectedRegion}
              onChange={(e) => { setSelectedRegion(e.target.value); setCompiled(false); }}
              className="w-full bg-slate-200/50 dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 dark:text-white focus:outline-none"
            >
              <option value="ALL">All Global Sectors</option>
              {regions.map(r => (
                <option key={r.id} value={r.name}>{r.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleCompile}
            disabled={compiling}
            className={`w-full py-3 rounded-xl text-xs font-mono font-bold tracking-widest uppercase transition-all cursor-pointer border flex items-center justify-center gap-2 ${
              compiling 
                ? "bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF] animate-pulse"
                : "bg-[#00FF9D]/10 hover:bg-[#00FF9D]/20 border-[#00FF9D]/40 text-[#00FF9D]"
            }`}
          >
            {compiling ? "COMPILING ESG LAYERS..." : "GENERATE SUSTAINABILITY REPORT"}
          </button>
        </div>
      </div>

      {/* Right panel: Export Actions */}
      <div className="lg:col-span-7 flex flex-col gap-3.5 overflow-y-auto pb-4 pr-1">
        
        {compiled ? (
          <div className="glass-panel rounded-2xl p-5 border border-[#00FF9D]/20 shadow-[0_0_15px_rgba(0,255,157,0.1)] space-y-4">
            <div className="flex items-center gap-2 text-[#00FF9D] text-glow-green">
              <CheckCircle2 size={16} />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">Report Compiled Successfully</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* PDF download */}
              <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between min-h-[140px] hover:border-[#00FF9D]/30 transition-all">
                <div className="flex justify-between items-start">
                  <FileText size={20} className="text-[#FF4D6D]" />
                  <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest font-bold">PDF Document</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-850 dark:text-white block">Sustainability Report</span>
                  <button
                    onClick={downloadPDF}
                    className="mt-3 py-2 px-4 bg-slate-200 hover:bg-slate-300 dark:bg-slate-900/50 dark:hover:bg-slate-800 border border-slate-350 dark:border-white/5 rounded-xl text-[10px] font-mono font-bold tracking-wider text-[#00FF9D] flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Download size={11} /> DOWNLOAD REPORT
                  </button>
                </div>
              </div>

              {/* CSV download */}
              <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between min-h-[140px] hover:border-[#00FF9D]/30 transition-all">
                <div className="flex justify-between items-start">
                  <FileSpreadsheet size={20} className="text-[#00FF9D]" />
                  <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest font-bold">CSV spreadsheet</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-850 dark:text-white block">Marine Telemetry Logs</span>
                  <button
                    onClick={downloadCSV}
                    className="mt-3 py-2 px-4 bg-slate-200 hover:bg-slate-300 dark:bg-slate-900/50 dark:hover:bg-slate-800 border border-slate-350 dark:border-white/5 rounded-xl text-[10px] font-mono font-bold tracking-wider text-[#00FF9D] flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Download size={11} /> DOWNLOAD DATA
                  </button>
                </div>
              </div>

            </div>

            {/* Share link */}
            <div className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Share2 size={16} className="text-[#00E5FF]" />
                <div className="text-xs">
                  <span className="text-slate-850 dark:text-white block font-bold">Shareable Dashboard Link</span>
                  <span className="text-slate-500 font-mono text-[10px]">https://aquacarbon-blue-twin.org/share/ecology-2026</span>
                </div>
              </div>
              <button
                onClick={handleShare}
                className="py-2 px-4 bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] rounded-xl text-[10px] font-mono font-bold tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Clipboard size={11} /> {copiedLink ? "COPIED!" : "COPY LINK"}
              </button>
            </div>

          </div>
        ) : (
          <div className="glass-panel rounded-2xl p-8 text-center flex-1 flex flex-col items-center justify-center min-h-[300px]">
            <FileText size={32} className="text-slate-400 dark:text-slate-650 mb-3" />
            <p className="text-sm font-mono text-slate-500 uppercase tracking-widest max-w-xs mx-auto">
              Configure parameters and compile the report to activate file exporters
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
