// frontend/components/AlertCenter.tsx

"use client";

import { useEffect, useState } from "react";
import type { Alert } from "@/lib/types";
import { ShieldAlert, Terminal, CheckCircle2, Navigation, AlertTriangle } from "lucide-react";

export default function AlertCenter() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<string>("ALL");
  const [acknowledged, setAcknowledged] = useState<Record<string, boolean>>({});
  const [dispatching, setDispatching] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Fetch initial alerts from the backend API
    fetch("http://localhost:8000/api/blue-carbon/alerts")
      .then(res => res.json())
      .then(data => setAlerts(data))
      .catch(err => console.error("Error loading alert center:", err));
  }, []);

  const handleAcknowledge = (id: string) => {
    setAcknowledged(prev => ({ ...prev, [id]: true }));
  };

  const handleDispatch = (id: string) => {
    setDispatching(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      // Simulate drone link established
      setAcknowledged(prev => ({ ...prev, [id]: true }));
      setDispatching(prev => ({ ...prev, [id]: false }));
    }, 2500);
  };

  const filteredAlerts = alerts.filter(a => {
    if (filter === "ALL") return true;
    if (filter === "DEFORESTATION") return a.alert_type === "Deforestation";
    if (filter === "FLOOD") return a.alert_type === "Flood Warning";
    if (filter === "CARBON") return a.alert_type === "Carbon Loss" || a.alert_type === "Health Alert";
    return true;
  });

  return (
    <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 overflow-hidden">
      
      {/* Left panel: Alert Filters */}
      <div className="lg:col-span-4 flex flex-col gap-3.5 overflow-y-auto pr-1">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-1.5 text-[#FF4D6D]">
            <ShieldAlert size={14} className="animate-pulse" />
            <span className="text-[10px] font-mono tracking-widest text-slate-500 dark:text-slate-400 uppercase font-bold">Alert Monitoring Command</span>
          </div>
          <h2 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Incident Feeds
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            Active satellite alerts, tidal sensor discrepancies, and drone patrol verification triggers.
          </p>
        </div>

        {/* Filter Selection Panel */}
        <div className="glass-panel rounded-2xl p-4 flex flex-col gap-2">
          {[
            { id: "ALL", label: "All Incidents" },
            { id: "DEFORESTATION", label: "Deforestation alerts" },
            { id: "FLOOD", label: "Flood warnings" },
            { id: "CARBON", label: "Carbon & Health anomalies" }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`px-4 py-3 rounded-xl text-left text-xs font-mono uppercase font-bold tracking-wider cursor-pointer border transition-all ${
                filter === item.id
                  ? "bg-[#FF4D6D]/10 border-[#FF4D6D]/30 text-[#FF4D6D] shadow-inner"
                  : "bg-slate-200/50 dark:bg-slate-900/40 border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right panel: Alerts List */}
      <div className="lg:col-span-8 flex flex-col gap-3.5 overflow-y-auto pb-4 pr-1">
        
        {filteredAlerts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center flex-1 flex flex-col items-center justify-center">
            <CheckCircle2 size={32} className="text-[#00FF9D] mb-3 animate-pulse" />
            <p className="text-sm font-mono text-slate-500 uppercase tracking-widest">
              All systems clear. No active alerts monitored.
            </p>
          </div>
        ) : (
          filteredAlerts.map((a) => {
            const isAck = acknowledged[a.id];
            const isDisp = dispatching[a.id];
            const colorClass = a.severity === "error" ? "text-[#FF4D6D] border-[#FF4D6D30]" 
                             : a.severity === "warning" ? "text-[#FFB547] border-[#FFB54730]" 
                             : "text-[#00E5FF] border-[#00E5FF30]";
            
            return (
              <div
                key={a.id}
                className={`glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border transition-all ${
                  isAck ? "opacity-60" : "border-slate-350 dark:border-white/5"
                }`}
              >
                {/* Details */}
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[9px] text-slate-400 dark:text-slate-650 shrink-0">{a.timestamp}</span>
                    <span className={`text-[9px] font-mono uppercase font-bold border rounded bg-slate-900/30 px-2 py-0.5 shrink-0 ${colorClass}`}>
                      {a.alert_type}
                    </span>
                    <span className="font-mono text-[9px] font-bold text-slate-500 uppercase truncate">{a.region}</span>
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-200 font-medium">
                    {a.message}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2 shrink-0 self-end md:self-center">
                  <button
                    onClick={() => handleAcknowledge(a.id)}
                    disabled={isAck}
                    className={`px-3.5 py-2 rounded-xl text-[10px] font-mono font-bold tracking-wider uppercase transition-all cursor-pointer border ${
                      isAck
                        ? "bg-slate-300 dark:bg-slate-900 border-transparent text-slate-500 cursor-not-allowed"
                        : "bg-[#00FF9D]/10 hover:bg-[#00FF9D]/20 border-[#00FF9D]/40 text-[#00FF9D]"
                    }`}
                  >
                    {isAck ? "ACKNOWLEDGED" : "ACKNOWLEDGE"}
                  </button>

                  <button
                    onClick={() => handleDispatch(a.id)}
                    disabled={isAck || isDisp}
                    className={`px-3.5 py-2 rounded-xl text-[10px] font-mono font-bold tracking-wider uppercase transition-all cursor-pointer border flex items-center gap-1.5 ${
                      isDisp 
                        ? "bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF] animate-pulse"
                        : isAck 
                        ? "bg-slate-300 dark:bg-slate-900 border-transparent text-slate-500 cursor-not-allowed"
                        : "bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 border-[#00E5FF]/40 text-[#00E5FF]"
                    }`}
                  >
                    <Navigation size={10} className={isDisp ? "animate-spin" : ""} />
                    {isDisp ? "DISPATCHING DRONE..." : "VERIFY INFIELD"}
                  </button>
                </div>

              </div>
            );
          })
        )}

      </div>

    </div>
  );
}
