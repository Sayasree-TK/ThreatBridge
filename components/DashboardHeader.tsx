"use client";

import { useEffect, useState } from "react";
import { Shield, Sun, Moon, Lock, Eye } from "lucide-react";
import { useTheme } from "@/providers/ThemeProvider";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function LiveClock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const ss = String(now.getSeconds()).padStart(2, "0");
      setTime(`${hh}:${mm}:${ss} IST`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return <span className="font-mono text-sm text-slate-300 tabular-nums">{time}</span>;
}

export function DashboardHeader() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between h-[65px] px-6 bg-[#0a0f1e]/90 backdrop-blur-md border-b border-white/6">
      {/* Left: Logo + tagline */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30">
          <Shield className="w-4 h-4 text-blue-400" />
        </div>
        <div>
          <div className="text-base font-bold text-white leading-none">ThreatBridge</div>
          <div className="text-[11px] text-slate-500 leading-none mt-0.5">
            AI-Driven Cybersecurity &amp; Transaction Intelligence
          </div>
        </div>
      </div>

      {/* Right: live indicator + clock + branding + avatar + theme */}
      <div className="flex items-center gap-4">
        {/* Live indicator */}
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          <span className="text-xs font-medium text-green-400 tracking-wide">LIVE</span>
        </div>

        <LiveClock />

        <span className="text-xs text-slate-500 hidden lg:block">
          FinSpark&apos;26 · Bank of Maharashtra
        </span>

        {/* Role badge */}
        {user && (
          <Badge
            className={`text-[11px] font-semibold px-2 py-0.5 ${
              user.role === "SOC Administrator"
                ? "bg-red-500/20 border-red-500/40 text-red-300"
                : "bg-blue-500/20 border-blue-500/40 text-blue-300"
            }`}
          >
            {user.role === "SOC Administrator" ? <Lock className="w-3 h-3 inline mr-1" /> : <Eye className="w-3 h-3 inline mr-1" />}
            {user.role}
          </Badge>
        )}

        {/* User avatar */}
        {user && (
          <button
            onClick={logout}
            title={`${user.role} — click to sign out`}
            className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-600/30 border border-blue-500/40 text-blue-300 text-xs font-bold hover:bg-blue-600/50 transition-colors"
          >
            {user.initials}
          </button>
        )}

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="w-8 h-8 text-slate-400 hover:text-white"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </div>
    </header>
  );
}
