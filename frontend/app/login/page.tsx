"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Lock, ShieldAlert, User, Terminal } from "lucide-react";

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cliLogs, setCliLogs] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const logs = [
      "SYS: Initialising decrypter handshake...",
      "SYS: Establishing secure websocket channels...",
      "SYS: Mapping IoT node endpoints...",
      "SYS: Ready. Access portal locked.",
    ];

    logs.forEach((log, index) => {
      setTimeout(() => {
        setCliLogs((prev) => [...prev, log]);
      }, (index + 1) * 300);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    setCliLogs((prev) => [...prev, `AUTH: Authenticating identity: ${username}...`]);

    const success = await login(username, password);

    if (success) {
      setCliLogs((prev) => [...prev, "AUTH: Handshake success! Initialising operator console..."]);
    } else {
      setError("INCORRECT ACCESS KEY OR PROFILE MATCH.");
      setCliLogs((prev) => [...prev, "AUTH: CRITICAL ERROR - HANDSHAKE REFUSED."]);
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-slate-100 dark:bg-[#020408] overflow-hidden scanlines relative px-4 transition-all duration-300">
      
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
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-[#020408]/85 to-[#020408]/95 pointer-events-none z-0" />

      {/* Background neon grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,229,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,229,255,0.04)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />

      {/* Main Container */}
      <div className="w-full max-w-[420px] z-10 flex flex-col gap-5">
        
        {/* Portal Header */}
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-[#00E5FF0d] border border-[#00E5FF33] flex items-center justify-center mx-auto mb-3 shadow-[0_0_20px_rgba(0,229,255,0.15)] animate-pulse">
            <Terminal size={20} className="text-[#00E5FF]" />
          </div>
          <h1 className="text-lg font-black tracking-widest text-slate-800 dark:text-white uppercase text-3d-cyan">
            OPERATIONS CONTROLS PORTAL
          </h1>
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-semibold">
            Level 3 Security Clearance Requested
          </p>
        </div>

        {/* Login Box */}
        <div className="glass-panel hover-scale rounded-2xl p-6.5 relative shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-widest block font-bold">
                Operator Profile ID
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                  <User size={13} />
                </span>
                <input
                  type="text"
                  required
                  placeholder="e.g. admin"
                  disabled={submitting}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-200/50 dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-xs font-mono text-slate-800 dark:text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]/60 focus:shadow-[0_0_15px_rgba(0,229,255,0.15)] transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-widest block font-bold">
                Security Access Token
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
                  <Lock size={13} />
                </span>
                <input
                  type="password"
                  required
                  placeholder="e.g. city_secret"
                  disabled={submitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-200/50 dark:bg-slate-900/40 border border-slate-300 dark:border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-xs font-mono text-slate-800 dark:text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]/60 focus:shadow-[0_0_15px_rgba(0,229,255,0.15)] transition-all"
                />
              </div>
            </div>

            {/* Error Notification */}
            {error && (
              <div className="flex items-center gap-2 bg-[#FF4D6D10] border border-[#FF4D6D30] rounded-xl p-2.5 text-[9px] font-mono text-[#FF4D6D] tracking-wide animate-shake">
                <ShieldAlert size={12} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 active:bg-[#00E5FF]/30 border border-[#00E5FF]/40 hover:border-[#00E5FF] text-[#00E5FF] font-mono font-semibold text-xs tracking-widest rounded-xl transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.08)] hover:shadow-[0_0_20px_rgba(0,229,255,0.25)] disabled:opacity-50"
            >
              {submitting ? "VERIFYING SIGNATURE..." : "ESTABLISH LINK"}
            </button>
          </form>

          {/* Credentials Helper */}
          <div className="mt-4 border-t border-slate-200 dark:border-white/5 pt-3 flex items-center justify-between text-[9px] font-mono text-slate-500">
            <span>DEFAULT KEY PROFILE:</span>
            <span className="text-[#00FF9D] bg-[#00FF9D10] px-2 py-0.5 rounded border border-[#00FF9D20] font-bold">
              admin / city_secret
            </span>
          </div>
        </div>

        {/* Live Decrypt logs */}
        <div className="glass-panel hover-scale rounded-2xl p-4">
          <p className="text-[9px] font-mono font-bold tracking-widest text-slate-400 mb-2 uppercase">
            LINK INGESTION LOGGER
          </p>
          <div className="font-mono text-[9px] text-[#00FF9D] space-y-0.5 max-h-[82px] overflow-y-auto leading-relaxed">
            {cliLogs.map((log, i) => (
              <div key={i} className="truncate">
                &gt; {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
