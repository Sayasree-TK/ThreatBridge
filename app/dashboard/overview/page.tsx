"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, ResponsiveContainer,
} from "recharts";
import { AlertTriangle, Activity, Target, Zap } from "lucide-react";
import { KpiCard } from "@/components/KpiCard";
import { CorrelationTable } from "@/components/CorrelationTable";
import { InvestigateDrawer } from "@/components/InvestigateDrawer";
import { Skeleton } from "@/components/ui/skeleton";
import { generateTimelineData } from "@/lib/data";
import type { Alert } from "@/lib/types";

const PIE_DATA = [
  { name: "Critical", value: 15, color: "#ef4444" },
  { name: "High",     value: 32, color: "#f59e0b" },
  { name: "Medium",   value: 38, color: "#3b82f6" },
  { name: "Low",      value: 15, color: "#22c55e" },
];

const sparklineData = [
  { v: 40 }, { v: 55 }, { v: 48 }, { v: 62 }, { v: 58 },
  { v: 71 }, { v: 66 }, { v: 80 }, { v: 74 }, { v: 88 },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

// Dark custom tooltip for Recharts
function DarkTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs space-y-1">
      <div className="text-slate-400 font-mono">{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color }}>
          {p.name}: <span className="font-bold">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function OverviewPage() {
  const [loaded, setLoaded] = useState(false);
  const [threats, setThreats] = useState(247);
  const [txnCount, setTxnCount] = useState(1284903);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(t);
  }, []);

  // Live-increment threats every 8s
  useEffect(() => {
    const id = setInterval(() => {
      setThreats((v) => v + Math.floor(Math.random() * 3 + 1));
    }, 8000);
    return () => clearInterval(id);
  }, []);

  // Live-increment txn every 5s
  useEffect(() => {
    const id = setInterval(() => {
      setTxnCount((v) => v + Math.floor(Math.random() * 10 + 3));
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const timelineData = generateTimelineData();

  const handleRowClick = (alert: Alert) => {
    setSelectedAlert(alert);
    setDrawerOpen(true);
  };

  if (!loaded) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Skeleton className="lg:col-span-3 h-64" />
          <Skeleton className="lg:col-span-2 h-64" />
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  return (
    <>
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="p-6 space-y-6"
      >
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Threats Detected Today"
            value={threats.toLocaleString("en-IN")}
            rawValue={threats}
            icon={<AlertTriangle className="w-4 h-4" />}
            iconColor="text-red-400"
            trend="+12 in last hour"
            trendColor="text-red-400"
            sparkline={
              <ResponsiveContainer width={80} height={32}>
                <LineChart data={sparklineData}>
                  <Line type="monotone" dataKey="v" stroke="#ef4444" dot={false} strokeWidth={1.5} />
                </LineChart>
              </ResponsiveContainer>
            }
            delay={0}
          />
          <KpiCard
            title="Transactions Monitored"
            value={txnCount.toLocaleString("en-IN")}
            rawValue={txnCount}
            icon={<Activity className="w-4 h-4" />}
            iconColor="text-blue-400"
            trend="NEFT · RTGS · UPI · IMPS"
            trendColor="text-slate-500"
            delay={0.1}
          />
          <KpiCard
            title="Correlation Accuracy"
            value="94.7%"
            icon={<Target className="w-4 h-4" />}
            iconColor="text-green-400"
            trend="vs 61.2% rule-based baseline"
            trendColor="text-green-400"
            delay={0.2}
          />
          <KpiCard
            title="Quantum Risk Index"
            value="68 / 100"
            icon={<Zap className="w-4 h-4" />}
            iconColor="text-purple-400"
            trend="3 assets need urgent PQC migration"
            trendColor="text-amber-400"
            delay={0.3}
          />
        </div>

        {/* Charts row */}
        <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Timeline chart */}
          <div className="lg:col-span-3 glass-card p-5">
            <h3 className="text-sm font-semibold text-white mb-4">
              Correlated Event Timeline — Last 24 Hours
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={timelineData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <defs>
                  <linearGradient id="secGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="txnGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <Tooltip content={<DarkTooltip />} />
                <Area type="monotone" dataKey="security" name="Security events"     stroke="#3b82f6" fill="url(#secGrad)" strokeWidth={1.5} />
                <Area type="monotone" dataKey="transactions" name="Txn anomalies"  stroke="#ef4444" fill="url(#txnGrad)" strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Donut chart */}
          <div className="lg:col-span-2 glass-card p-5 flex flex-col">
            <h3 className="text-sm font-semibold text-white mb-4">Alert Severity Breakdown</h3>
            <div className="relative flex-1 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={PIE_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {PIE_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Center label */}
              <div className="absolute pointer-events-none text-center">
                <div className="text-xl font-bold text-white">247</div>
                <div className="text-[10px] text-slate-500">Total</div>
              </div>
            </div>
            {/* Legend */}
            <div className="grid grid-cols-2 gap-1.5 mt-2">
              {PIE_DATA.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: d.color }} />
                  {d.name} {d.value}%
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Live correlation feed */}
        <motion.div variants={fadeUp} className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            <h3 className="text-sm font-semibold text-white">Live Correlation Feed</h3>
          </div>
          <CorrelationTable onRowClick={handleRowClick} />
        </motion.div>
      </motion.div>

      <InvestigateDrawer
        alert={selectedAlert}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  );
}
