// frontend/components/Dashboard.tsx

"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { useAuth } from "@/hooks/useAuth";
import type { Region, Alert } from "@/lib/types";
import { 
  AlertCircle, CheckCircle2, ShieldAlert, Globe, 
  Map, BarChart4, Leaf, Play, Pause, RotateCcw, HelpCircle 
} from "lucide-react";

// Ingesting all sub-tabs/modules
import LandingPage from "./LandingPage";
import RegionDetail from "./RegionDetail";
import ChangeDetection from "./ChangeDetection";
import ClimateSimulator from "./ClimateSimulator";
import AlertCenter from "./AlertCenter";
import ReportsExport from "./ReportsExport";
import AiInsights from "./AiInsights";
import Globe3D from "./Globe3D";
import PowerBiMock from "./PowerBiMock";
import RestorationPlanner from "./RestorationPlanner";
import AiChatbot from "./AiChatbot";

const CityMap = dynamic(() => import("./CityMap"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

const DARK_STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const SATELLITE_STYLE = {
  version: 8,
  sources: {
    "satellite-tiles": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      ],
      tileSize: 256
    }
  },
  layers: [
    {
      id: "satellite-background",
      type: "raster",
      source: "satellite-tiles",
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

function MapSkeleton() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-[#020408] rounded-xl animate-pulse">
      <div className="text-center space-y-2">
        <div className="w-10 h-10 rounded-full border-2 border-[#00E5FF] border-t-transparent animate-spin mx-auto" />
        <p className="text-xs font-mono text-slate-500 tracking-widest">INITIALISING GLOBAL CARTOGRAPHY</p>
      </div>
    </div>
  );
}

function SidebarSkeleton() {
  return (
    <aside className="w-full h-full space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-xl bg-[#0E1420] h-[72px] animate-pulse" />
      ))}
    </aside>
  );
}

function AlertConsole() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    // Ingest alerts list from the mock API
    fetch("http://localhost:8000/api/blue-carbon/alerts")
      .then(res => res.json())
      .then(data => setAlerts(data.slice(0, 5)))
      .catch(err => console.error("Error loading alert console:", err));
  }, []);

  return (
    <div className="absolute bottom-16 left-4 z-10 w-80 max-h-[140px] glass-panel rounded-2xl p-3.5 flex flex-col gap-2">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-2">
        <div className="flex items-center gap-1.5">
          <ShieldAlert size={13} className="text-[#FF4D6D] animate-pulse" />
          <span className="font-mono text-xs font-bold tracking-widest text-slate-500 dark:text-slate-400 uppercase">Alert Feed</span>
        </div>
        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">Live telemetry</span>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin">
        {alerts.map((a) => {
          const colorClass = a.severity === "error" ? "text-[#FF4D6D]" : a.severity === "warning" ? "text-[#FFB547]" : "text-[#00FF9D]";
          const Icon = a.severity === "error" ? ShieldAlert : a.severity === "warning" ? AlertCircle : CheckCircle2;

          return (
            <div key={a.id} className="flex gap-2 items-start text-xs font-mono leading-tight">
              <span className="text-slate-450 dark:text-slate-600 shrink-0 text-[10px]">{a.timestamp}</span>
              <Icon size={12} className={`${colorClass} shrink-0 mt-0.5`} />
              <span className="text-slate-600 dark:text-slate-350 min-w-0 break-words font-medium">{a.message}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard({ initialRegions }: { initialRegions: Region[] }) {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<string>("landing");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [timelineYear, setTimelineYear] = useState<number>(2026);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [mapStyleName, setMapStyleName] = useState<"dark" | "satellite">("dark");
  
  // Shared Selected Region State
  const [selectedRegionId, setSelectedRegionId] = useState<string>("sundarbans");
  const [regions, setRegions] = useState<Region[]>(initialRegions || []);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isScrollingRef = useRef<boolean>(false);

  useEffect(() => {
    if (initialRegions && initialRegions.length > 0) {
      setRegions(initialRegions);
    } else {
      // Fallback region fetch
      fetch("http://localhost:8000/api/blue-carbon/regions")
        .then(res => res.json())
        .then(data => {
          setRegions(data);
          if (data.length > 0) setSelectedRegionId(data[0].id);
        })
        .catch(err => console.error("Error setting regions:", err));
    }
  }, [initialRegions]);

  const selectedRegion = regions.find(r => r.id === selectedRegionId) || null;

  // Sync theme with HTML document class
  useEffect(() => {
    const savedTheme = localStorage.getItem("twin_theme") as "dark" | "light" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.body.classList.toggle("light", savedTheme === "light");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("twin_theme", nextTheme);
    document.body.classList.toggle("light", nextTheme === "light");
  };

  // Timeline simulation player loop
  useEffect(() => {
    let timerId: ReturnType<typeof setInterval>;
    if (isPlaying) {
      timerId = setInterval(() => {
        setTimelineYear((year) => {
          if (year >= 2050) {
            setIsPlaying(false);
            return 2050;
          }
          return year + 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [isPlaying]);

  // Scroll Spy logic to update activeTab based on visible section
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const sections = [
      "landing", "global", "region_detail", "change_detection",
      "analytics", "insights", "planner", "simulator", "alerts", "reports"
    ];

    const observerOptions = {
      root: scrollContainer,
      rootMargin: "-25% 0px -55% 0px", // triggers when section is in the upper middle of viewport
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      // If we are currently scrolling programmatically, ignore observer updates to avoid jitter
      if (isScrollingRef.current) return;
      
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id.replace("sec-", "");
          setActiveTab(sectionId);
        }
      });
    }, observerOptions);

    sections.forEach((id) => {
      const el = document.getElementById(`sec-${id}`);
      if (el) observer.observe(el);
    });

    return () => {
      sections.forEach((id) => {
        const el = document.getElementById(`sec-${id}`);
        if (el) observer.unobserve(el);
      });
    };
  }, [regions]);

  // Handle navbar clicks with smooth scroll
  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    const element = document.getElementById(`sec-${tabId}`);
    if (element && scrollContainerRef.current) {
      isScrollingRef.current = true;
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      // Release block after scroll completes
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 850);
    }
  };

  // Handle region select callback from world map
  const handleSelectRegion = (id: string) => {
    setSelectedRegionId(id);
    handleNavClick("region_detail");
  };

  // Handle region select from sidebar search input
  const handleSelectRegionAndScroll = (id: string) => {
    setSelectedRegionId(id);
    handleNavClick("region_detail");
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-100 dark:bg-[#020408] overflow-hidden scanlines">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-[#00E5FF] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-mono text-slate-500 tracking-widest uppercase animate-pulse">
            Initialising Blue Carbon Twin Environment...
          </p>
        </div>
      </div>
    );
  }

  const mapStyle = mapStyleName === "dark" ? DARK_STYLE : (SATELLITE_STYLE as any);

  // Total carbon stored metric helper
  const totalCarbonStored = regions.reduce((acc, r) => acc + r.carbon_stored_tons, 0);

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-100 dark:bg-black scanlines overflow-hidden transition-all duration-300">
      
      {/* Top Navigation Bar (in a straight line from top of website, right corner) */}
      <TopBar 
        activeTab={activeTab} 
        setActiveTab={handleNavClick} 
        theme={theme} 
        toggleTheme={toggleTheme} 
        regions={regions}
        onSelectRegion={handleSelectRegionAndScroll}
      />

      {/* Stacked Viewports (explorable by scrolling, expands to screen size exactly) */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto scroll-smooth bg-slate-50 dark:bg-black snap-y snap-mandatory relative"
      >
        
        {/* Section 1: Landing Page */}
        <section 
          id="sec-landing" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col justify-center border-b border-slate-200 dark:border-white/10 p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              HOME
            </h2>
          </div>
          <div className="flex-1 overflow-hidden">
            <LandingPage onExplore={() => handleNavClick("global")} />
          </div>
        </section>

        {/* Section 2: Global Map Monitoring */}
        <section 
          id="sec-global" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col border-b border-slate-200 dark:border-white/10 p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              01. GLOBAL BLUE CARBON MONITORING MAP
            </h2>
          </div>
          
          <div className="flex-1 w-full flex flex-col md:flex-row gap-3.5 overflow-hidden">
            {/* Left Sidebar Info */}
            <div className="w-full md:w-72 xl:w-80 shrink-0 overflow-y-auto scrollbar-none pb-4">
              <Suspense fallback={<SidebarSkeleton />}>
                <Sidebar regions={regions} />
              </Suspense>
            </div>

            {/* Map Canvas */}
            <div className="flex-1 relative rounded-2xl overflow-hidden border border-slate-350 dark:border-white/10 shadow-lg flex flex-col bg-white dark:bg-black">
              <div className="flex-1 relative overflow-hidden">
                <Suspense fallback={<MapSkeleton />}>
                  <CityMap 
                    regions={regions} 
                    mapStyle={mapStyle} 
                    timelineYear={timelineYear} 
                    onSelectRegion={handleSelectRegion}
                  />
                </Suspense>
                <AlertConsole />

                {/* Floating Map Style toggler */}
                <div className="absolute top-4 right-[160px] z-10 flex items-center bg-white/95 dark:bg-black/95 border border-slate-300 dark:border-white/10 rounded-full p-1 backdrop-blur-md shadow-sm">
                  {[
                    { id: "dark", label: "Vector" },
                    { id: "satellite", label: "Satellite" },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setMapStyleName(s.id as any)}
                      className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase font-bold tracking-wider cursor-pointer transition-all ${
                        mapStyleName === s.id
                          ? "bg-black dark:bg-white text-white dark:text-black shadow-md"
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Interactive Simulation Timeline Slider */}
              <div className="h-16 bg-white/95 dark:bg-black/95 border-t border-slate-200 dark:border-white/10 px-5 flex items-center justify-between gap-6 shrink-0 z-20">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-neutral-900/40 hover:bg-slate-200 dark:hover:bg-neutral-900 border border-slate-300 dark:border-white/10 flex items-center justify-center text-slate-800 dark:text-white cursor-pointer transition-all shrink-0 shadow-sm"
                    title={isPlaying ? "Pause Simulation" : "Play Projections Simulation"}
                  >
                    {isPlaying ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
                  </button>
                  <button
                    onClick={() => { setTimelineYear(2026); setIsPlaying(false); }}
                    className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-neutral-900/40 hover:bg-slate-200 dark:hover:bg-neutral-900 border border-slate-300 dark:border-white/10 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer transition-all shrink-0 shadow-sm"
                    title="Reset Simulation Year"
                  >
                    <RotateCcw size={12} />
                  </button>
                </div>

                <div className="flex-1 flex items-center gap-4">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 font-bold">2026</span>
                  <input
                    type="range"
                    min="2026"
                    max="2050"
                    value={timelineYear}
                    onChange={(e) => { setTimelineYear(Number(e.target.value)); setIsPlaying(false); }}
                    className="flex-1 h-1 bg-slate-200 dark:bg-neutral-900 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 font-bold">2050</span>
                </div>

                <div className="flex items-center gap-3 border-l border-slate-200 dark:border-white/10 pl-4 shrink-0">
                  <p className="text-xs font-mono tracking-widest text-slate-400 uppercase font-bold">Target Projection</p>
                  <span className="font-data text-base font-bold text-slate-900 dark:text-white px-2.5 py-1 bg-slate-100 dark:bg-neutral-900/40 border border-slate-300 dark:border-white/10 rounded-lg min-w-[56px] text-center">
                    {timelineYear}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Region Detail Page */}
        <section 
          id="sec-region_detail" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col border-b border-slate-200 dark:border-white/10 p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              02. REGION PROFILE & LIVE TELEMETRY DETAILS
            </h2>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <RegionDetail 
              region={selectedRegion} 
              onAnalyze={() => handleNavClick("change_detection")} 
            />
          </div>
        </section>

        {/* Section 4: Change Detection Page */}
        <section 
          id="sec-change_detection" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col border-b border-slate-200 dark:border-white/10 p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              03. CANOPY DEGRADATION CHANGE DETECTION
            </h2>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <ChangeDetection region={selectedRegion} />
          </div>
        </section>

        {/* Section 5: Carbon Analytics Dashboard */}
        <section 
          id="sec-analytics" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col border-b border-slate-200 dark:border-white/10 p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              04. POWER BI PORTAL & CARBON ANALYTICS
            </h2>
          </div>
          
          <div className="flex-1 overflow-hidden animate-float">
            <PowerBiMock />
          </div>
        </section>

        {/* Section 6: AI Insights Center */}
        <section 
          id="sec-insights" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col border-b border-slate-200 dark:border-white/10 p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              05. AI ECO-INSIGHT ENGINE
            </h2>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <AiInsights onNavigateTab={(tab) => handleNavClick(tab)} />
          </div>
        </section>

        {/* Section 7: Restoration Planner */}
        <section 
          id="sec-planner" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col border-b border-slate-200 dark:border-white/10 p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              06. COASTAL RESTORATION SPECIES PLANNER
            </h2>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <RestorationPlanner />
          </div>
        </section>

        {/* Section 8: Climate Simulator */}
        <section 
          id="sec-simulator" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col border-b border-slate-200 dark:border-white/10 p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              07. CARBON SEQUESTRATION SIMULATOR
            </h2>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <ClimateSimulator baseCarbon={totalCarbonStored} />
          </div>
        </section>

        {/* Section 9: Alert & Notification Center */}
        <section 
          id="sec-alerts" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col border-b border-slate-200 dark:border-white/10 p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              08. TELEMETRY ALERT CONSOLE
            </h2>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <AlertCenter />
          </div>
        </section>

        {/* Section 10: Reports & Export */}
        <section 
          id="sec-reports" 
          className="h-[calc(100vh-4rem)] w-full snap-start flex flex-col p-6 overflow-hidden relative"
        >
          {/* Label section first */}
          <div className="mb-3.5 shrink-0 border-b border-slate-200 dark:border-white/5 pb-2">
            <h2 className="text-sm md:text-lg font-mono font-black tracking-widest text-purple-800 dark:text-purple-500 uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-purple-800 dark:bg-purple-500 rounded-sm shrink-0" />
              09. COMPILED DATA EXPORTER
            </h2>
          </div>
          
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            <div className="flex-1 overflow-y-auto">
              <ReportsExport regions={regions} />
            </div>

            {/* Bottom Footer indicators */}
            <footer className="h-12 shrink-0 flex flex-wrap items-center justify-between px-2 gap-4 border-t border-slate-250 dark:border-white/10 pt-4 text-slate-500 mt-4">
              <div className="flex gap-4">
                {[
                  { dot: "#00FF9D", label: "Reserves — Sentinel classification" },
                  { dot: "#00E5FF", label: "Telemetry — live float stream (2s)" },
                  { dot: "#FFB547", label: "ML forecasts — Carbon decay models" },
                ].map(({ dot, label }) => (
                  <div key={label} className="flex items-center gap-1.5 font-mono text-xs">
                    <span className="w-2 h-2 rounded-full" style={{ background: dot }} />
                    <span className="font-bold">{label}</span>
                  </div>
                ))}
              </div>
              <div className="font-mono text-xs font-semibold">
                © 2026 AquaCarbon Digital Twin
              </div>
            </footer>
          </div>
        </section>

      </div>

      {/* Floating collapsible AI Chatbot Assistant */}
      <AiChatbot />

    </div>
  );
}
