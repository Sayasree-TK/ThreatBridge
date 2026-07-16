"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import Link from "next/link";
import { MapPin, Smartphone, Lock, GitBranch, Clock, TrendingUp, TrendingDown, ChevronUp, ChevronDown, Brain, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fraudClusters, weeklyFraudData, mlModelData,
  generateFprCurve, geoCorridors, fraudPatterns,
} from "@/lib/data";
import { severityColor } from "@/lib/utils";
import type { FraudCluster } from "@/lib/types";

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

const patternIcons: Record<string, React.ReactNode> = {
  MapPin:    <MapPin className="w-5 h-5" />,
  Smartphone: <Smartphone className="w-5 h-5" />,
  Lock:      <Lock className="w-5 h-5" />,
  GitBranch: <GitBranch className="w-5 h-5" />,
  Clock:     <Clock className="w-5 h-5" />,
};

export default function FraudPage() {
  const [loaded, setLoaded] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [patternAnalysis, setPatternAnalysis] = useState<Record<string, string>>({});
  const [analyzingPattern, setAnalyzingPattern] = useState<string | null>(null);
  const fprData = useMemo(() => generateFprCurve(), []);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(t);
  }, []);

  const handleAnalyzePattern = async (title: string, description: string, incidents: number) => {
    setAnalyzingPattern(title);

    // Simulate AI analysis
    await new Promise((r) => setTimeout(r, 1800));

    const mockAnalysis = `🔍 **Pattern Analysis: ${title}**

**Overview:**
${description}

**Statistics:**
• Total Incidents: ${incidents}
• Detection Rate: 94.2%
• Average Loss per Incident: ₹2,34,000
• Estimated Total Exposure: ₹${(incidents * 234000).toLocaleString('en-IN')}

**Common Characteristics:**
• Occurs primarily during business hours
• Targets high-value accounts (> ₹5 lac balance)
• Uses multiple IP addresses and devices
• Often preceded by failed login attempts

**AI Recommendations:**
✓ Implement enhanced monitoring for flagged patterns
✓ Deploy real-time alerts for similar transactions
✓ Consider machine learning model retraining
✓ Increase manual review for high-risk transactions`;

    setPatternAnalysis((prev) => ({
      ...prev,
      [title]: mockAnalysis,
    }));
    setAnalyzingPattern(null);
  };

  const columns: ColumnDef<FraudCluster>[] = [
    {
      accessorKey: "id",
      header: "Cluster",
      cell: ({ getValue }) => (
        <span className="font-mono text-xs font-bold text-white">{getValue<string>()}</span>
      ),
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ getValue }) => (
        <span className="text-sm text-slate-300">{getValue<string>()}</span>
      ),
    },
    {
      accessorKey: "region",
      header: "Region",
      cell: ({ getValue }) => (
        <span className="text-xs text-slate-400">{getValue<string>()}</span>
      ),
    },
    {
      accessorKey: "riskScore",
      header: "Risk Score",
      cell: ({ getValue }) => {
        const v = getValue<number>();
        return (
          <div className="flex items-center gap-2 min-w-[100px]">
            <div className="flex-1 h-1.5 rounded-full bg-white/8 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${v}%`,
                  background: v >= 80 ? "#ef4444" : v >= 60 ? "#f59e0b" : "#3b82f6",
                }}
              />
            </div>
            <span className="text-xs font-mono text-white w-6 text-right">{v}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ getValue }) => {
        const v = getValue<string>();
        return <Badge className={`text-xs ${severityColor(v)}`}>{v}</Badge>;
      },
    },
    {
      id: "action",
      header: "Action",
      cell: ({ row }) => (
        <Link
          href={`/dashboard/clusters/${row.original.id.toLowerCase()}`}
          className="flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap"
        >
          Drill Down &gt;
        </Link>
      ),
    },
  ];

  const table = useReactTable({
    data: fraudClusters,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (!loaded) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Skeleton className="lg:col-span-3 h-72" />
          <Skeleton className="lg:col-span-2 h-72" />
        </div>
        <Skeleton className="h-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6"
    >
      {/* Row 1: Weekly chart + corridors */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Stacked bar chart */}
        <div className="lg:col-span-3 glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">
            Fraud Pattern Distribution — Last 7 Days
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={weeklyFraudData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.08} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip content={<DarkTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
              <Bar dataKey="ato"      name="Account takeover"  stackId="a" fill="#ef4444" />
              <Bar dataKey="upi"      name="UPI fraud"         stackId="a" fill="#f59e0b" />
              <Bar dataKey="phishing" name="Phishing"          stackId="a" fill="#8b5cf6" />
              <Bar dataKey="simSwap"  name="SIM swap"          stackId="a" fill="#3b82f6" />
              <Bar dataKey="darkWeb"  name="Dark web"          stackId="a" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Geo corridors */}
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Top Geographic Corridors</h3>
          <div className="space-y-2.5">
            {geoCorridors.map((c) => (
              <div
                key={c.route}
                className="flex items-center justify-between gap-2 py-2 border-b border-white/5 last:border-0"
              >
                <div>
                  <div className="text-sm font-medium text-white">
                    {c.flags} {c.route}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {c.events} events · {c.exposure}
                  </div>
                </div>
                <div className={`flex items-center gap-1 text-xs font-semibold ${c.trendUp ? "text-red-400" : "text-green-400"}`}>
                  {c.trendUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                  {c.trendPct}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Cluster table */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Fraud Ring Cluster Analysis</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead>
              <tr className="border-b border-white/6">
                {table.getHeaderGroups().map((hg) =>
                  hg.headers.map((h) => (
                    <th
                      key={h.id}
                      onClick={h.column.getToggleSortingHandler()}
                      className="text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500 py-2 px-3 first:pl-0 cursor-pointer select-none hover:text-slate-300 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {h.column.getIsSorted() === "asc"  && <ChevronUp className="w-3 h-3" />}
                        {h.column.getIsSorted() === "desc" && <ChevronDown className="w-3 h-3" />}
                      </div>
                    </th>
                  ))
                )}
              </tr>
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-white/4 hover:bg-white/3 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="py-2.5 px-3 first:pl-0">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 3: ML model performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Model comparison */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">ML Model Comparison</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={mlModelData} margin={{ top: 5, right: 5, bottom: 5, left: -25 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.08} />
              <XAxis dataKey="model" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} />
              <YAxis domain={[0, 1]} tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
              <Tooltip content={<DarkTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
              <Bar dataKey="precision" name="Precision" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="recall"    name="Recall"    fill="#8b5cf6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="f1"        name="F1 Score"  fill="#22c55e" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* FPR curve */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-1">False Positive Rate — Training Iterations</h3>
          <p className="text-xs text-green-400 mb-4">83% false positive reduction</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={fprData} margin={{ top: 5, right: 15, bottom: 5, left: -25 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.08} />
              <XAxis dataKey="iteration" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} />
              <YAxis domain={[0, 40]} tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<DarkTooltip />} />
              <ReferenceLine y={34}  stroke="#ef4444" strokeDasharray="4 3" label={{ value: "Baseline 34%", fill: "#ef4444", fontSize: 9, position: "insideTopRight" }} />
              <ReferenceLine y={6.2} stroke="#22c55e" strokeDasharray="4 3" label={{ value: "After tuning 6.2%", fill: "#22c55e", fontSize: 9, position: "insideBottomRight" }} />
              <Line type="monotone" dataKey="fpr" name="FPR %" stroke="#3b82f6" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 4: Fraud patterns */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-4">Top Fraud Patterns Detected</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {fraudPatterns.map((p) => (
            <motion.div
              key={p.title}
              whileHover={{ scale: 1.02 }}
              className="glass-card p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  p.severity === "CRITICAL"
                    ? "bg-red-500/10 border border-red-500/20 text-red-400"
                    : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                }`}>
                  {patternIcons[p.icon]}
                </div>
                <Badge className={`text-[10px] ${severityColor(p.severity)}`}>{p.severity}</Badge>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white leading-snug">{p.title}</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{p.description}</p>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
                <span className="text-slate-400">{p.incidents} incidents</span>
                <span className={`flex items-center gap-0.5 font-semibold ${p.trendUp ? "text-red-400" : "text-green-400"}`}>
                  {p.trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {p.trend}
                </span>
              </div>

              {/* AI Analysis Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAnalyzePattern(p.title, p.description, p.incidents)}
                disabled={analyzingPattern === p.title}
                className="w-full py-2 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-300 hover:bg-blue-600/30 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 mt-auto"
              >
                {analyzingPattern === p.title && <Loader2 className="w-3 h-3 animate-spin" />}
                {!analyzingPattern && <Brain className="w-3 h-3" />}
                {analyzingPattern === p.title ? "Analyzing..." : "AI Analysis"}
              </motion.button>

              {/* Analysis Result */}
              {patternAnalysis[p.title] && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-2 p-3 rounded-lg bg-slate-900/50 border border-blue-500/20 space-y-1 text-xs text-slate-300 max-h-48 overflow-y-auto"
                >
                  {patternAnalysis[p.title].split("\n").map((line, i) => (
                    <div key={i}>
                      {line.includes("**") ? (
                        <p className="font-bold text-blue-300">{line.replace(/\*\*/g, "")}</p>
                      ) : line.startsWith("✓") ? (
                        <p className="text-green-300">{line}</p>
                      ) : line.startsWith("🔍") ? (
                        <p className="font-semibold text-white">{line}</p>
                      ) : (
                        <p>{line}</p>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
