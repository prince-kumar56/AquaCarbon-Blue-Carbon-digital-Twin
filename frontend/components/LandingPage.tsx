// frontend/components/LandingPage.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { fetchBlueCarbonStats } from "@/lib/api";
import type { BlueCarbonStats } from "@/lib/types";
import { Shield, Sparkles, Anchor, Leaf, BarChart2 } from "lucide-react";

export default function LandingPage({ onExplore }: { onExplore: () => void }) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<BlueCarbonStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlueCarbonStats()
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching landing stats:", err);
        setLoading(false);
      });
  }, []);

  const handleExploreClick = () => {
    if (isAuthenticated) {
      onExplore();
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-y-auto px-4 py-8">
      {/* Background looping ocean video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none z-0"
      >
        <source src="https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-ocean-waves-loop-42865-large.mp4" type="video/mp4" />
      </video>

      {/* Dark theme blend overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-[#020408]/80 to-[#020408]/95 pointer-events-none z-0" />

      {/* Background glowing gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-[#00FF9D]/5 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-[#00E5FF]/5 blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="max-w-[900px] w-full text-center space-y-10 z-10">
        {/* Header Hero */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FF9D]/10 border border-[#00FF9D]/20 text-[#00FF9D] text-[10px] font-mono font-bold uppercase tracking-wider animate-bounce">
            <Sparkles size={12} className="animate-spin" /> Blue Carbon Digital Twin Active
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-slate-800 dark:text-white uppercase tracking-wider leading-none text-3d-green mb-2">
            AquaCarbon Monitor
          </h1>
          <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
            Blue Carbon refers to the carbon captured and sequestered by the world&apos;s ocean and coastal ecosystems. 
            Mangroves, seagrass meadows, and salt marshes trap carbon up to <strong>10x faster</strong> than terrestrial forests. 
            AquaCarbon provides a real-time digital twin to monitor, analyze, and simulate coastal restoration.
          </p>
        </div>

        {/* Action button */}
        <div>
          <button
            onClick={handleExploreClick}
            className="px-8 py-4 bg-[#00FF9D]/10 hover:bg-[#00FF9D]/20 active:bg-[#00FF9D]/30 border border-[#00FF9D]/50 hover:border-[#00FF9D] text-[#00FF9D] font-mono font-bold text-sm tracking-widest rounded-2xl transition-all cursor-pointer shadow-[0_0_20px_rgba(0,255,157,0.1)] hover:shadow-[0_0_30px_rgba(0,255,157,0.3)] hover:scale-[1.03]"
          >
            EXPLORE BLUE TWIN DASHBOARD →
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
          {[
            {
              title: "Total Carbon Stored",
              value: loading ? "..." : `${((stats?.total_carbon_stored_tons ?? 77100000) / 1000000).toFixed(1)}M Tons`,
              desc: "Organic carbon locked in soil & biomass",
              icon: Anchor,
              color: "text-[#00E5FF] bg-[#00E5FF10]",
              glow: "text-[#00E5FF]"
            },
            {
              title: "Area Under Monitoring",
              value: loading ? "..." : `${((stats?.total_area_monitored_hectares ?? 1027000) / 1000).toFixed(0)}K Ha`,
              desc: "Coastal wetlands & marine sanctuaries",
              icon: Leaf,
              color: "text-[#00FF9D] bg-[#00FF9D10]",
              glow: "text-[#00FF9D]"
            },
            {
              title: "CO₂ Equivalents Saved",
              value: loading ? "..." : `${((stats?.carbon_emissions_prevented_co2_tons ?? 282957) / 1000).toFixed(1)}K Tons`,
              desc: "Atmospheric CO₂ offset per year",
              icon: BarChart2,
              color: "text-[#FFB547] bg-[#FFB54710]",
              glow: "text-[#FFB547]"
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="glass-panel hover-scale rounded-2xl p-6 flex flex-col justify-between text-left min-h-[170px]"
              >
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">
                    {item.title}
                  </span>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.color}`}>
                    <Icon size={16} />
                  </div>
                </div>
                <div className="mt-4">
                  <span className={`text-3xl font-black block font-data leading-none text-2d-cyber ${item.glow}`}>
                    {item.value}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-1.5 block">
                    {item.desc}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Feature Cards brief */}
        <div className="flex items-center justify-center gap-6 text-[10px] font-mono text-slate-400 dark:text-slate-600 tracking-wider">
          <span className="flex items-center gap-1.5"><Shield size={10} className="text-[#00E5FF]" /> L3 ENCRYPTION STATUS</span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-700" />
          <span className="flex items-center gap-1.5"><Anchor size={10} className="text-[#00FF9D]" /> OCEAN SENSOR WEBSTREAM</span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-700" />
          <span className="flex items-center gap-1.5"><Leaf size={10} className="text-[#FFB547]" /> RESTORATION SIMULATOR READY</span>
        </div>
      </div>
    </div>
  );
}
