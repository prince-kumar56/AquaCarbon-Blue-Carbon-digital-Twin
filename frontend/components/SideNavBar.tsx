// frontend/components/SideNavBar.tsx

"use client";

import { useEffect, useState, useRef } from "react";
import { 
  Globe, LogOut, User, Sun, Moon, BarChart4, 
  Leaf, Waves, ShieldAlert, FileText, Map, Eye, Sliders, BrainCircuit, Search, X
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { Region } from "@/lib/types";

interface SideNavBarProps {
  activeTab: string;
  setActiveTab: (t: string) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  regions: Region[];
  onSelectRegion: (id: string) => void;
}

export default function SideNavBar({ 
  activeTab, 
  setActiveTab, 
  theme, 
  toggleTheme,
  regions,
  onSelectRegion
}: SideNavBarProps) {
  const [time, setTime] = useState<string>("");
  const { user, logout } = useAuth();
  
  // Search state for region search box
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showSearchResults, setShowSearchResults] = useState<boolean>(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function tick() {
      setTime(new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit", minute: "2-digit", second: "2-digit",
        timeZone: "Asia/Kolkata",
      }));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Handle click outside search results to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredRegions = searchQuery.trim() 
    ? regions.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.ecosystem_type.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const handleRegionSelect = (id: string) => {
    onSelectRegion(id);
    setSearchQuery("");
    setShowSearchResults(false);
  };

  return (
    <aside className="w-64 md:w-72 h-screen shrink-0 flex flex-col border-r border-slate-350/20 dark:border-white/5 bg-slate-100/70 dark:bg-[#090F1D] backdrop-blur-md z-20 transition-all duration-300 p-4 justify-between">
      
      {/* Top Part: Logo, Search, Menu */}
      <div className="space-y-6 flex-1 flex flex-col overflow-y-auto scrollbar-none">
        
        {/* Brand logo */}
        <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab("landing")}>
          <div className="w-10 h-10 rounded-xl bg-[#00E5FF18] flex items-center justify-center border border-[#00E5FF30]">
            <Globe size={20} className="text-[#00E5FF]" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-800 dark:text-white tracking-wide uppercase font-space">AquaCarbon</p>
            <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tracking-widest uppercase">Blue Carbon Twin</p>
          </div>
        </div>

        {/* Type to select region search box */}
        {user && (
          <div ref={searchRef} className="relative shrink-0">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => setShowSearchResults(true)}
                placeholder="Type to select region..."
                className="w-full bg-slate-200/50 dark:bg-[#141B2B] border border-slate-300/60 dark:border-[rgba(0,229,255,0.12)] rounded-xl pl-9 pr-8 py-2 text-xs md:text-sm text-slate-800 dark:text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF] transition-all font-mono"
              />
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            
            {showSearchResults && searchQuery.trim() !== "" && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-[#141B2B] border border-slate-300 dark:border-[rgba(0,229,255,0.18)] rounded-xl shadow-lg max-h-60 overflow-y-auto z-30 divide-y divide-slate-100 dark:divide-slate-800">
                {filteredRegions.length > 0 ? (
                  filteredRegions.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => handleRegionSelect(r.id)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-100 dark:hover:bg-white/5 transition-all flex flex-col gap-0.5"
                    >
                      <span className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{r.name}</span>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase">{r.ecosystem_type} • {(r.carbon_stored_tons / 1000000).toFixed(1)}M t</span>
                    </button>
                  ))
                ) : (
                  <div className="px-3.5 py-3 text-xs text-slate-500 dark:text-slate-450 font-mono text-center">
                    No regions match search
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Navigation Menu (Vertical) */}
        {user && (
          <nav className="flex-1 space-y-1">
            {[
              { id: "landing", label: "Home", icon: Globe },
              { id: "global", label: "Global Map", icon: Map },
              { id: "region_detail", label: "Details Panel", icon: Eye },
              { id: "change_detection", label: "Change Detection", icon: Sliders },
              { id: "analytics", label: "Carbon Analytics", icon: BarChart4 },
              { id: "insights", label: "AI Insights", icon: BrainCircuit },
              { id: "planner", label: "Restoration Planner", icon: Leaf },
              { id: "simulator", label: "Climate Simulator", icon: Waves },
              { id: "alerts", label: "Alerts Center", icon: ShieldAlert },
              { id: "reports", label: "Data Exporter", icon: FileText }
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold font-mono uppercase tracking-wider transition-all cursor-pointer border-l-2 ${
                    active
                      ? "border-[#00E5FF] bg-[#00E5FF]/5 text-[#00E5FF] text-glow-cyan font-bold"
                      : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-350/20 dark:hover:bg-white/5"
                  }`}
                >
                  <Icon size={14} className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Bottom Part: Theme, User Profile, Sign Out, Clock */}
      <div className="border-t border-slate-350/20 dark:border-white/5 pt-4 mt-2 space-y-4 shrink-0">
        
        {/* Theme and Clock Row */}
        <div className="flex items-center justify-between">
          <button
            onClick={toggleTheme}
            title="Toggle Light/Dark Theme"
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-2 rounded-xl border border-slate-350/20 dark:border-white/5 bg-slate-200/40 dark:bg-white/5 cursor-pointer transition-all flex items-center justify-center w-9 h-9"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          
          <div className="font-mono text-[11px] md:text-xs text-slate-500 dark:text-slate-450 tracking-wider">
            {time}
          </div>
        </div>

        {/* User Info Row */}
        {user && (
          <div className="flex items-center justify-between bg-slate-200/40 dark:bg-[#141B2B] border border-slate-300/40 dark:border-[rgba(0,229,255,0.10)] rounded-2xl p-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-xl bg-[#00FF9D18] flex items-center justify-center border border-[#00FF9D35] shrink-0">
                <User size={13} className="text-[#00FF9D]" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider font-bold truncate leading-none">
                  {user}
                </p>
                <p className="text-[9px] font-mono text-slate-500 dark:text-slate-450 mt-0.5">Admin Role</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out of Portal"
              className="text-slate-400 hover:text-[#FF4D6D] hover:bg-[#FF4D6D10] p-2 rounded-xl transition-all cursor-pointer"
            >
              <LogOut size={14} />
            </button>
          </div>
        )}

      </div>

    </aside>
  );
}
