"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, AlertTriangle, Zap, GitBranch, Brain, Zap as ZapAuto } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard/overview", label: "Overview",       icon: LayoutDashboard },
  { href: "/dashboard/alerts",   label: "Threat Alerts",  icon: AlertTriangle },
  { href: "/dashboard/quantum",  label: "Quantum Risk",   icon: Zap },
  { href: "/dashboard/fraud",    label: "Fraud Patterns", icon: GitBranch },
  { href: "/dashboard/threat-analysis", label: "AI Analysis", icon: Brain },
  { href: "/dashboard/automation", label: "Automation", icon: ZapAuto },
  { href: "/dashboard/ai-engine-status", label: "AI Engine Status", icon: Brain },
];

export function TabNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 px-6 border-b border-white/6 bg-[#0a0f1e]/80 backdrop-blur-md sticky top-[65px] z-30">
      {tabs.map((tab) => {
        const active = pathname === tab.href || (tab.href !== "/dashboard/overview" && pathname.startsWith(tab.href));
        const Icon = tab.icon;
        return (
          <Link key={tab.href} href={tab.href} className="relative">
            <div
              className={cn(
                "flex items-center gap-2 px-4 py-3.5 text-sm font-medium transition-colors duration-150",
                active ? "text-white" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </div>
            {active && (
              <motion.div
                layoutId="tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-t-full"
                transition={{ type: "spring", stiffness: 400, damping: 40 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
