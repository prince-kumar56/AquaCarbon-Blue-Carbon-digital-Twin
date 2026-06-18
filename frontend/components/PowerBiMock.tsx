// frontend/components/PowerBiMock.tsx

"use client";

import { useState } from "react";
import { 
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, 
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
  ComposedChart, Line, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ScatterChart, Scatter, ZAxis, FunnelChart, Funnel, LabelList
} from "recharts";
import { Download, FileText, Filter, MoreHorizontal, RefreshCw, Share2, BarChart4 } from "lucide-react";

export default function PowerBiMock() {
  const [activePage, setActivePage] = useState("Executive Summary");
  const [filterYear, setFilterYear] = useState("All");

  // Mock Blue Carbon Sequestration & Loss trends (Dark Theme Styled)
  const carbonTrendData = [
    { year: "2020", Mangrove: 280, Seagrass: 190, SaltMarsh: 110 },
    { year: "2021", Mangrove: 295, Seagrass: 205, SaltMarsh: 115 },
    { year: "2022", Mangrove: 310, Seagrass: 215, SaltMarsh: 120 },
    { year: "2023", Mangrove: 322, Seagrass: 210, SaltMarsh: 118 }, // Drop due to local logging/storm
    { year: "2024", Mangrove: 340, Seagrass: 228, SaltMarsh: 125 },
    { year: "2025", Mangrove: 355, Seagrass: 242, SaltMarsh: 132 },
    { year: "2026", Mangrove: 372, Seagrass: 256, SaltMarsh: 140 },
  ];

  const carbonLossData = [
    { year: "2020", Deforestation: 15, SeaLevelRise: 8, ThermalStress: 12 },
    { year: "2021", Deforestation: 18, SeaLevelRise: 9, ThermalStress: 14 },
    { year: "2022", Deforestation: 22, SeaLevelRise: 11, ThermalStress: 18 },
    { year: "2023", Deforestation: 35, SeaLevelRise: 14, ThermalStress: 24 }, // Spikes
    { year: "2024", Deforestation: 28, SeaLevelRise: 16, ThermalStress: 19 },
    { year: "2025", Deforestation: 20, SeaLevelRise: 18, ThermalStress: 15 },
    { year: "2026", Deforestation: 12, SeaLevelRise: 21, ThermalStress: 11 }, // Decreasing due to restoration campaigns
  ];

  const ecosystemMixData = [
    { name: "Mangroves", value: 48, color: "#00FF9D" },
    { name: "Seagrass Beds", value: 36, color: "#00E5FF" },
    { name: "Salt Marshes", value: 16, color: "#FFB547" },
  ];

  const regionalOffsetRank = [
    { name: "Sundarbans", offset: 1240 },
    { name: "Shark Bay", offset: 950 },
    { name: "Florida Everglades", offset: 740 },
    { name: "GBR Seagrass", offset: 680 },
    { name: "Kenyan Belt", offset: 320 },
  ];

  // Radar ecological parameters comparison
  const ecologicalIndexData = [
    { subject: "Canopy Density", Mangrove: 85, Seagrass: 35, SaltMarsh: 60, fullMark: 100 },
    { subject: "Biomass Volume", Mangrove: 95, Seagrass: 25, SaltMarsh: 50, fullMark: 100 },
    { subject: "Salinity Buffer", Mangrove: 90, Seagrass: 85, SaltMarsh: 70, fullMark: 100 },
    { subject: "Wave Attenuation", Mangrove: 98, Seagrass: 15, SaltMarsh: 65, fullMark: 100 },
    { subject: "Sediment Trapping", Mangrove: 88, Seagrass: 90, SaltMarsh: 80, fullMark: 100 },
  ];

  // Composed historical path actual vs target
  const sequestrationPathData = [
    { year: "2020", Actual: 580, Target: 550 },
    { year: "2021", Actual: 610, Target: 600 },
    { year: "2022", Actual: 645, Target: 650 },
    { year: "2023", Actual: 650, Target: 700 }, // Drop below target (degradation)
    { year: "2024", Actual: 693, Target: 750 },
    { year: "2025", Actual: 780, Target: 800 },
    { year: "2026", Actual: 890, Target: 850 }, // Restoration recovery above target!
  ];

  // Bubble chart dataset: Ecosystem Area (ha) vs Carbon density (t/ha) vs Stored Carbon (radius)
  const carbonBubbleData = [
    { name: "Sundarbans Delta", area: 120, density: 10.3, carbon: 1240, type: "Mangrove" },
    { name: "Shark Bay Beds", area: 95, density: 10.0, carbon: 950, type: "Seagrass" },
    { name: "Everglades Wetland", area: 85, density: 8.7, carbon: 740, type: "SaltMarsh" },
    { name: "GBR Meadows", area: 110, density: 6.2, carbon: 680, type: "Seagrass" },
    { name: "Kenyan Belt", area: 45, density: 7.1, carbon: 320, type: "Mangrove" },
  ];

  // Funnel chart dataset: Restoration zone attrition stages
  const restorationFunnelData = [
    { value: 100, name: "1. Potential Areas", fill: "#3b82f6" },
    { value: 80, name: "2. Feasible Sites", fill: "#06b6d4" },
    { value: 55, name: "3. Approved Plans", fill: "#10b981" },
    { value: 32, name: "4. Seeded/Planted", fill: "#84cc16" },
    { value: 16, name: "5. Fully Restored", fill: "#00FF9D" },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-[#030712] text-slate-350 rounded-2xl overflow-hidden border border-slate-800 dark:border-white/5 shadow-2xl relative">
      
      {/* Power BI Workspace Header */}
      <div className="h-11 shrink-0 bg-[#0f172a] border-b border-slate-800 px-5 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2.5 font-medium">
          <span className="w-5 h-5 bg-[#F2C811] flex items-center justify-center text-xs font-black text-black rounded-md shadow-md">
            P
          </span>
          <span className="font-bold text-slate-250">Power BI Pro Portal</span>
          <span className="text-slate-650">/</span>
          <span className="text-slate-300">Blue Carbon Analytics & ESG Dashboard</span>
        </div>
        
        <div className="flex items-center gap-2.5 font-mono text-xs text-slate-500">
          <span className="w-2 h-2 rounded-full bg-[#00FF9D] animate-ping" />
          <span className="flex items-center gap-1.5 font-semibold">
            <RefreshCw size={11} className="animate-spin" /> Live GIS Ingestion
          </span>
        </div>
      </div>

      {/* Power BI Action Ribbon */}
      <div className="h-10 shrink-0 bg-[#162238]/60 border-b border-slate-800 px-4 flex items-center justify-between text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-1.5 hover:text-white px-2.5 py-1 rounded hover:bg-white/5 cursor-pointer transition-all">
            <FileText size={13} /> File
          </button>
          <button className="flex items-center gap-1.5 hover:text-white px-2.5 py-1 rounded hover:bg-white/5 cursor-pointer transition-all">
            <Download size={13} /> Export Audit
          </button>
          <button className="flex items-center gap-1.5 hover:text-white px-2.5 py-1 rounded hover:bg-white/5 cursor-pointer transition-all">
            <Share2 size={13} /> Share Workspace
          </button>
          <button className="flex items-center gap-1.5 hover:text-white px-2.5 py-1 rounded hover:bg-white/5 cursor-pointer transition-all">
            <Filter size={13} /> Reset Filter Cards
          </button>
        </div>
        
        <button className="hover:bg-white/5 p-1.5 rounded cursor-pointer text-slate-500 hover:text-slate-300">
          <MoreHorizontal size={14} />
        </button>
      </div>

      {/* Main Report Container */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Page list Pane (Enlarged sheets list) */}
        <div className="w-60 shrink-0 bg-[#070b14] border-r border-slate-800/80 flex flex-col justify-between py-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-slate-500 font-bold px-4 py-1.5 uppercase tracking-widest">
              Report Sheets
            </p>
            {[
              "Executive Summary",
              "Carbon Loss Trends",
              "Ecosystem Proportions",
              "Offset Sequestration",
              "Ecosystem Index (Radar)",
              "Sequestration Path (Composed)",
              "Carbon Density (Bubble)",
              "Restoration Funnel"
            ].map((p) => {
              const active = activePage === p;
              return (
                <button
                  key={p}
                  onClick={() => setActivePage(p)}
                  className={`w-full text-left px-4 py-2.5 text-xs font-mono uppercase tracking-wider transition-all border-l-2 cursor-pointer ${
                    active 
                      ? "bg-[#00E5FF]/5 text-[#00E5FF] border-[#00E5FF] font-bold text-glow-cyan" 
                      : "text-slate-400 border-transparent hover:bg-white/5 hover:text-slate-100"
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
          
          <div className="px-4 text-[10px] font-mono text-slate-600">
            PRO WORKSPACE EMBED · v15.4
          </div>
        </div>

        {/* Center Report canvas - Fills the main field */}
        <div className="flex-1 bg-[#020408] overflow-y-auto p-6 space-y-6">
          
          {/* Top KPI row (Enlarged) */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              { label: "Total CO₂ Stored", val: "282.9M t", change: "Locked in soil biomass", accent: "#00E5FF" },
              { label: "CO₂ Released", val: "22.6M t", change: "Deforestation & dieback", accent: "#FF4D6D" },
              { label: "Net Carbon Balance", val: "260.3M t", change: "Active sink reserve", accent: "#00FF9D" },
              { label: "Estuary Ingress Index", val: "0.12 ppt/yr", change: "Salinity buffer optimal", accent: "#FFB547" },
            ].map((kpi) => (
              <div key={kpi.label} className="glass-panel hover-scale rounded-2xl p-4.5 border-l-2"
                   style={{ borderLeftColor: kpi.accent }}>
                <p className="text-xs font-mono font-bold text-slate-500 tracking-wider uppercase">
                  {kpi.label}
                </p>
                <p className="text-xl md:text-2xl font-bold leading-tight mt-1.5 font-data" style={{ color: kpi.accent }}>
                  {kpi.val}
                </p>
                <p className="text-xs text-slate-450 font-mono mt-1 font-semibold">
                  {kpi.change}
                </p>
              </div>
            ))}
          </div>

          {/* Active page chart canvas (Taller and larger to occupy empty space) */}
          <div className="glass-panel hover-scale rounded-2xl p-6 min-h-[500px] flex flex-col justify-between">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3.5 mb-4 shrink-0">
              <div className="flex items-center gap-2">
                <BarChart4 size={15} className="text-[#00E5FF]" />
                <h2 className="text-xs md:text-sm font-mono font-bold text-white tracking-widest uppercase">
                  {activePage} — Visual Analytics
                </h2>
              </div>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">
                Chart Engine: {
                  activePage === "Ecosystem Proportions" ? "Radial Donut" : 
                  activePage === "Offset Sequestration" ? "Horizontal Bar" : 
                  activePage === "Carbon Loss Trends" ? "Stacked Bar" : 
                  activePage === "Ecosystem Index (Radar)" ? "Radar Grid" : 
                  activePage === "Sequestration Path (Composed)" ? "Composed Combo" : 
                  activePage === "Carbon Density (Bubble)" ? "Multi-Dimension Bubble" :
                  activePage === "Restoration Funnel" ? "Funnel Attrition" : "Stacked Area"
                }
              </span>
            </div>

            <div className="flex-1 w-full min-h-[420px] font-mono text-xs flex items-center justify-center">
              {activePage === "Executive Summary" ? (
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={carbonTrendData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="pbiMan" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00FF9D" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#00FF9D" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="pbiSea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="pbiSal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FFB547" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#FFB547" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="year" stroke="#94A3B8" fontSize={11} tickMargin={8} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickMargin={8} />
                    <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 15 }} />
                    <Area type="monotone" dataKey="Mangrove" stroke="#00FF9D" strokeWidth={2} fill="url(#pbiMan)" stackId="1" />
                    <Area type="monotone" dataKey="Seagrass" stroke="#00E5FF" strokeWidth={2} fill="url(#pbiSea)" stackId="1" />
                    <Area type="monotone" dataKey="SaltMarsh" stroke="#FFB547" strokeWidth={2} fill="url(#pbiSal)" stackId="1" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : activePage === "Carbon Loss Trends" ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={carbonLossData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="year" stroke="#94A3B8" fontSize={11} tickMargin={8} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickMargin={8} />
                    <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 15 }} />
                    <Bar dataKey="Deforestation" fill="#FF4D6D" stackId="a" barSize={25} />
                    <Bar dataKey="SeaLevelRise" fill="#FFB547" stackId="a" barSize={25} />
                    <Bar dataKey="ThermalStress" fill="#805AD5" stackId="a" barSize={25} />
                  </BarChart>
                </ResponsiveContainer>
              ) : activePage === "Ecosystem Proportions" ? (
                <div className="flex flex-col md:flex-row items-center justify-center gap-16 w-full h-full">
                  <div className="w-[280px] h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={ecosystemMixData}
                          innerRadius={80}
                          outerRadius={110}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {ecosystemMixData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", fontSize: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-4">
                    <p className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">Acreage Percentages</p>
                    {ecosystemMixData.map((d) => (
                      <div key={d.name} className="flex items-center gap-4 text-sm">
                        <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ background: d.color }} />
                        <span className="font-semibold text-slate-300">{d.name}</span>
                        <span className="font-mono text-slate-500">({d.value}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : activePage === "Offset Sequestration" ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={regionalOffsetRank} layout="vertical" margin={{ left: 20, right: 10, top: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis type="number" stroke="#94A3B8" fontSize={11} />
                    <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={11} width={120} />
                    <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="offset" fill="#DD6B20" radius={[0, 4, 4, 0]} barSize={18}>
                      {regionalOffsetRank.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#00E5FF" : "#00FF9D"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : activePage === "Ecosystem Index (Radar)" ? (
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={ecologicalIndexData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={11} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={9} />
                    <Radar name="Mangrove" dataKey="Mangrove" stroke="#00FF9D" fill="#00FF9D" fillOpacity={0.15} />
                    <Radar name="Seagrass" dataKey="Seagrass" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.15} />
                    <Radar name="SaltMarsh" dataKey="SaltMarsh" stroke="#FFB547" fill="#FFB547" fillOpacity={0.15} />
                    <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 15 }} />
                  </RadarChart>
                </ResponsiveContainer>
              ) : activePage === "Sequestration Path (Composed)" ? (
                <ResponsiveContainer width="100%" height={400}>
                  <ComposedChart data={sequestrationPathData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="year" stroke="#94A3B8" fontSize={11} tickMargin={8} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickMargin={8} />
                    <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 15 }} />
                    <Bar dataKey="Actual" barSize={25} fill="#00FF9D" radius={[4, 4, 0, 0]} />
                    <Line type="monotone" dataKey="Target" stroke="#00E5FF" strokeWidth={2.5} dot={{ r: 4, strokeWidth: 1 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : activePage === "Carbon Density (Bubble)" ? (
                <ResponsiveContainer width="100%" height={400}>
                  <ScatterChart margin={{ top: 15, right: 30, bottom: 10, left: -15 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.04)" />
                    <XAxis type="number" dataKey="area" name="Acreage Area" unit="k Ha" stroke="#94A3B8" fontSize={11} />
                    <YAxis type="number" dataKey="density" name="Carbon Density" unit=" t/Ha" stroke="#94A3B8" fontSize={11} />
                    <ZAxis type="number" dataKey="carbon" range={[80, 500]} name="Total Carbon Stored" unit="M Tons" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 15 }} />
                    <Scatter name="Mangrove Areas" data={carbonBubbleData.filter(d => d.type === "Mangrove")} fill="#00FF9D" />
                    <Scatter name="Seagrass Beds" data={carbonBubbleData.filter(d => d.type === "Seagrass")} fill="#00E5FF" />
                    <Scatter name="Salt Marsh Wetlands" data={carbonBubbleData.filter(d => d.type === "SaltMarsh")} fill="#FFB547" />
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-[380px] flex items-center justify-center">
                  <div className="w-full max-w-[550px]">
                    <ResponsiveContainer width="100%" height={350}>
                      <FunnelChart>
                        <Tooltip contentStyle={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", fontSize: 12 }} />
                        <Funnel dataKey="value" data={restorationFunnelData} isAnimationActive>
                          <LabelList position="right" fill="#94A3B8" stroke="none" dataKey="name" fontSize={11} />
                        </Funnel>
                      </FunnelChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right collapsible Filter Pane (Slightly wider) */}
        <div className="w-56 shrink-0 bg-[#070b14] border-l border-slate-800/80 p-4 space-y-4">
          <div className="flex items-center gap-1.5 border-b border-slate-800 pb-3">
            <Filter size={13} className="text-slate-500" />
            <span className="text-xs font-mono font-bold tracking-widest text-slate-500 uppercase">
              Filters Panel
            </span>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">
                Target Timeline
              </label>
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-350 focus:outline-none focus:border-[#00E5FF]/60 cursor-pointer"
              >
                <option value="All">All Years</option>
                <option value="2020">2020 Baseline</option>
                <option value="2023">2023 Disturbance</option>
                <option value="2026">2026 Assessment</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">
                Ecosystem Type
              </label>
              <div className="space-y-2.5 mt-2">
                {["Mangrove Canopy", "Seagrass Submerged", "Salt Marsh Wetland"].map((l) => (
                  <label key={l} className="flex items-center gap-2.5 text-xs text-slate-400 select-none cursor-pointer hover:text-slate-200 transition-all font-mono">
                    <input type="checkbox" defaultChecked className="rounded border-slate-800 bg-slate-900 text-[#00A3C4] focus:ring-0 w-3.5 h-3.5 cursor-pointer" />
                    <span>{l}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
