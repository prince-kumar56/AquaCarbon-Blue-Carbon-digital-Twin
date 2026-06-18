// frontend/components/TopBar.tsx

"use client";

import { useEffect, useState, useRef } from "react";
import { 
  Globe, LogOut, User, Sun, Moon, BarChart4, 
  Leaf, Waves, ShieldAlert, FileText, Map, Eye, Sliders, BrainCircuit, Search, X
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { Region } from "@/lib/types";

interface TopBarProps {
  activeTab: string;
  setActiveTab: (t: string) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  regions: Region[];
  onSelectRegion: (id: string) => void;
}

export default function TopBar({ 
  activeTab, 
  setActiveTab, 
  theme, 
  toggleTheme,
  regions,
  onSelectRegion
}: TopBarProps) {
  const [time, setTime] = useState<string>("");
  const { user, logout } = useAuth();
  
  // Search state for region search box
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showSearchResults, setShowSearchResults] = useState<boolean>(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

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

  // Handle click outside search results to close dropdown and collapse input if empty
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
        if (!searchQuery) {
          setIsSearchOpen(false);
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchQuery]);

  const filteredRegions = searchQuery.trim() 
    ? regions.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.ecosystem_type.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const handleRegionSelect = (id: string) => {
    onSelectRegion(id);
    setSearchQuery("");
    setShowSearchResults(false);
  };

  return (
    <header className="h-16 shrink-0 flex items-center justify-between gap-6 px-6 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-black z-40 transition-all duration-300 sticky top-0 w-full">
      
      {/* Left side: Brand Logo */}
      <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab("landing")}>
        <div className="w-9 h-9 rounded-xl bg-black dark:bg-white flex items-center justify-center border border-slate-200 dark:border-white/10">
          <Globe size={18} className="text-white dark:text-black" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-black text-slate-900 dark:text-white tracking-wide uppercase font-space">AquaCarbon</p>
          <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tracking-widest uppercase">Blue Carbon Twin</p>
        </div>
      </div>

      {/* Right side navigation & controls (in a straight line from right corner) */}
      <div className="flex items-center gap-2 lg:gap-4 min-w-0">
        
        {/* Region Search Input ("Type to select") */}
        {user && (
          <div ref={searchRef} className="relative hidden lg:block shrink-0">
            {!isSearchOpen ? (
              <button
                onClick={() => {
                  setIsSearchOpen(true);
                  setTimeout(() => inputRef.current?.focus(), 50);
                }}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-neutral-900/40 hover:bg-slate-200 dark:hover:bg-neutral-900 border border-slate-250 dark:border-white/10 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer transition-all shrink-0"
                title="Search Regions"
              >
                <Search size={14} className="shrink-0" />
              </button>
            ) : (
              <div className="relative w-40 xl:w-48 transition-all duration-300">
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchResults(true);
                  }}
                  onFocus={() => setShowSearchResults(true)}
                  onBlur={() => {
                    setTimeout(() => {
                      if (!searchQuery) setIsSearchOpen(false);
                    }, 200);
                  }}
                  placeholder="Type to select region..."
                  className="w-full bg-slate-100 dark:bg-black border border-slate-300 dark:border-white/20 rounded-full pl-4 pr-8 py-1.5 text-xs text-slate-800 dark:text-white placeholder-slate-500 focus:outline-none focus:border-slate-400 dark:focus:border-white transition-all font-mono"
                />
                {!searchQuery ? (
                  <Search size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                ) : (
                  <button 
                    onClick={() => {
                      setSearchQuery("");
                      setIsSearchOpen(false);
                      setShowSearchResults(false);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            )}
            
            {showSearchResults && searchQuery.trim() !== "" && (
              <div className="absolute top-full right-0 mt-2 bg-white dark:bg-black border border-slate-200 dark:border-white/10 rounded-xl shadow-xl max-h-60 overflow-y-auto z-50 divide-y divide-slate-150 dark:divide-white/10 w-64">
                {filteredRegions.length > 0 ? (
                  filteredRegions.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => handleRegionSelect(r.id)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-100 dark:hover:bg-white/10 transition-all flex flex-col gap-0.5"
                    >
                      <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">{r.name}</span>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase">{r.ecosystem_type} • {(r.carbon_stored_tons / 1000000).toFixed(1)}M t</span>
                    </button>
                  ))
                ) : (
                  <div className="px-3.5 py-3 text-xs text-slate-500 dark:text-slate-400 font-mono text-center">
                    No matching regions
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Navigation Menu in a straight line */}
        {user && (
          <nav className="flex items-center gap-2 bg-slate-100/80 dark:bg-neutral-900/60 p-1.5 border border-slate-200 dark:border-white/10 rounded-full overflow-x-auto scrollbar-none py-1">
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
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs md:text-sm font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shrink-0 border ${
                    active
                      ? "bg-slate-950 dark:bg-[#00E5FF]/15 text-white dark:text-[#00E5FF] border-slate-800 dark:border-[#00E5FF]/30 shadow-md dark:shadow-[0_0_12px_rgba(0,229,255,0.2)] font-extrabold"
                      : "border-transparent text-slate-650 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/5"
                  }`}
                >
                  <Icon size={14} className="shrink-0" />
                  <span className={`hidden ${active ? "inline" : "hidden"}`}>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Theme, Clock, User Profile */}
        <div className="flex items-center gap-3 shrink-0">
          
          {/* Light/Dark Toggle */}
          <button
            onClick={toggleTheme}
            title="Toggle Light/Dark Theme"
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-full border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-neutral-900/40 cursor-pointer transition-all flex items-center justify-center w-8 h-8"
          >
            {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          
          {/* User Profile */}
          {user && (
            <div className="flex items-center gap-2 border-l border-slate-200 dark:border-white/10 pl-3">
              <span className="w-8 h-8 rounded-full bg-slate-100 dark:bg-neutral-900/40 flex items-center justify-center border border-slate-200 dark:border-white/15 shrink-0 text-slate-700 dark:text-slate-350">
                <User size={13} />
              </span>
              <button
                onClick={logout}
                title="Sign Out of Portal"
                className="text-slate-400 hover:text-red-500 p-1.5 rounded-full hover:bg-red-500/10 transition-all cursor-pointer"
              >
                <LogOut size={13} />
              </button>
            </div>
          )}

          {/* Clock */}
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tracking-wider hidden lg:block">
            {time}
          </div>
        </div>

      </div>

    </header>
  );
}