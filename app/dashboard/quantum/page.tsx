"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Atom, ChevronUp, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { QuantumGauge } from "@/components/QuantumGauge";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { quantumAssets, hndlEvents, generateHndlChartData } from "@/lib/data";
import type { QuantumAsset } from "@/lib/types";
import { cn } from "@/lib/utils";

function DarkTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <div className="text-slate-400 font-mono mb-1">{`Hour ${label}`}</div>
      <div className="text-purple-300 font-bold">{payload[0].value} MB</div>
    </div>
  );
}

const qDayColors: Record<string, string> = {
  Critical: "text-red-400 bg-red-500/10 border-red-500/20",
  High:     "text-amber-400 bg-amber-500/10 border-amber-500/20",
  Medium:   "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  Safe:     "text-green-400 bg-green-500/10 border-green-500/20",
};
const statusColors: Record<string, string> = {
  Urgent:  "text-red-400",
  Planned: "text-amber-400",
  Queued:  "text-blue-400",
  Safe:    "text-green-400",
};
const statusIcons: Record<string, string> = {
  Urgent: "⚠", Planned: "🔄", Queued: "📋", Safe: "✅",
};
const riskIcons: Record<string, string> = {
  Critical: "🔴", High: "🟠", Medium: "🟡", Safe: "🟢",
};

export default function QuantumPage() {
  const [loaded, setLoaded] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const hndlData = useMemo(() => generateHndlChartData(), []);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(t);
  }, []);

  const columns: ColumnDef<QuantumAsset>[] = [
    { accessorKey: "asset",            header: "Asset",           cell: ({ getValue }) => <span className="text-sm font-medium text-white">{getValue<string>()}</span> },
    { accessorKey: "encryption",       header: "Encryption",      cell: ({ getValue }) => <span className="font-mono text-xs text-slate-300">{getValue<string>()}</span> },
    { accessorKey: "algorithmType",    header: "Algorithm Type",  cell: ({ getValue }) => <span className="text-xs text-slate-400">{getValue<string>()}</span> },
    {
      accessorKey: "qDayRisk",
      header: "Q-Day Risk",
      cell: ({ getValue }) => {
        const v = getValue<string>();
        return <Badge className={`text-xs ${qDayColors[v] ?? ""}`}>{riskIcons[v]} {v}</Badge>;
      },
    },
    { accessorKey: "priority",         header: "Priority",        cell: ({ getValue }) => <span className="text-xs text-slate-400 font-mono">{getValue<string>()}</span> },
    { accessorKey: "recommendedAction", header: "Recommended Action", cell: ({ getValue }) => <span className="text-xs text-slate-300">{getValue<string>()}</span> },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ getValue }) => {
        const v = getValue<string>();
        return <span className={`text-xs font-medium ${statusColors[v] ?? ""}`}>{statusIcons[v]} {v}</span>;
      },
    },
  ];

  const table = useReactTable({
    data: quantumAssets,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (!loaded) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-2/3" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Skeleton className="lg:col-span-3 h-72" />
          <Skeleton className="lg:col-span-2 h-72" />
        </div>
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
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold gradient-text">
          Harvest-Now-Decrypt-Later (HNDL) Threat Detection
        </h2>
        <p className="text-sm text-slate-400 mt-1.5 max-w-3xl leading-relaxed">
          Nation-state actors are capturing encrypted banking data today to decrypt when quantum computers reach
          cryptographic relevance (~2029–2032). Mosca inequality analysis indicates immediate action required for 3 assets.
        </p>
      </div>

      {/* Row 1: HNDL chart + gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* HNDL chart */}
        <div className="lg:col-span-3 glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">
            HNDL Exfiltration Monitor — 48h
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={hndlData} margin={{ top: 10, right: 10, bottom: 5, left: -10 }}>
              <defs>
                <linearGradient id="hndlGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.08} />
              <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} interval={5} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip content={<DarkTooltip />} />
              {/* Anomaly threshold */}
              <ReferenceLine
                y={200}
                stroke="#f59e0b"
                strokeDasharray="4 3"
                label={{ value: "Anomaly threshold", fill: "#f59e0b", fontSize: 10, position: "insideTopLeft" }}
              />
              {/* HNDL signal spikes */}
              <ReferenceLine
                x={18}
                stroke="#ef4444"
                strokeDasharray="4 3"
                label={{ value: "HNDL 840 MB", fill: "#ef4444", fontSize: 9, position: "top" }}
              />
              <ReferenceLine
                x={36}
                stroke="#ef4444"
                strokeDasharray="4 3"
                label={{ value: "HNDL 1.2 GB", fill: "#ef4444", fontSize: 9, position: "top" }}
              />
              <Area
                type="monotone"
                dataKey="value"
                name="Exfiltration (MB)"
                stroke="#8b5cf6"
                fill="url(#hndlGrad)"
                strokeWidth={1.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Gauge */}
        <div className="lg:col-span-2 glass-card p-5 flex flex-col items-center justify-center gap-4">
          <h3 className="text-sm font-semibold text-white self-start">Quantum Vulnerability Score</h3>
          <QuantumGauge score={68} />
        </div>
      </div>

      {/* Row 2: Asset inventory */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">
          Quantum-Vulnerable Asset Inventory
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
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
                  onClick={() => toast.info(`Asset ${row.original.asset} — full audit available in CSAM`)}
                  className="border-b border-white/4 hover:bg-white/3 cursor-pointer transition-colors"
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

      {/* Row 3: Mosca inequality */}
      <div className="glass-card p-6 border-l-4 border-purple-500">
        <div className="flex items-center gap-2 mb-4">
          <Atom className="w-5 h-5 text-purple-400" />
          <h3 className="text-sm font-semibold text-white">Mosca Inequality Analysis</h3>
        </div>

        {/* Formula */}
        <div className="flex items-center gap-4 flex-wrap mb-5 font-mono">
          <div className="glass-card px-4 py-3 text-center">
            <div className="text-2xl font-bold text-white">n + x &lt; y</div>
          </div>
          <div className="space-y-1.5 text-sm">
            {[
              { var: "n", val: "3 years",    label: "Time to build quantum-safe infrastructure" },
              { var: "x", val: "15 years",   label: "Minimum data confidentiality requirement" },
              { var: "y", val: "4–6 years",  label: "Estimated time until Q-Day" },
            ].map((item) => (
              <div key={item.var} className="flex items-baseline gap-2">
                <span className="font-bold text-purple-400 w-4">{item.var}</span>
                <span className="text-white">=</span>
                <span className="text-amber-300 font-medium">{item.val}</span>
                <span className="text-slate-500 text-xs">({item.label})</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-red-500/8 border border-red-500/20 rounded-xl p-4 mb-5">
          <p className="text-sm text-red-200 leading-relaxed">
            <span className="font-bold">3 + 15 = 18 years</span> of protection needed vs{" "}
            <span className="font-bold">4–6 years</span> until Q-Day. The inequality{" "}
            <span className="font-bold text-red-400">FAILS</span>. Data transmitted today is already at
            quantum risk. Immediate PQC migration required for all P1 and P2 assets.
          </p>
        </div>

        {/* Timeline bar */}
        <div className="mb-4">
          <div className="relative h-8 rounded-xl overflow-hidden flex">
            <div className="flex-1 bg-green-500/20 flex items-center justify-center text-[11px] text-green-300 font-medium">
              Today 2026
            </div>
            <div className="w-[30%] bg-amber-500/20 flex items-center justify-center text-[11px] text-amber-300 font-medium">
              Q-Day ~2030
            </div>
            <div className="w-[40%] bg-red-500/20 flex items-center justify-center text-[11px] text-red-300 font-medium">
              Records until 2040+
            </div>
          </div>
          <div className="flex justify-between text-[10px] text-slate-600 mt-1 px-1">
            <span>2026</span>
            <span>2030</span>
            <span>2040</span>
          </div>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Reference: NIST FIPS 203 (ML-KEM, Aug 2024). Deploy hybrid classical + PQC during transition.
          FIPS 204 (ML-DSA) for digital signatures.
        </p>
      </div>

      {/* Row 4: HNDL event log */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">HNDL Event Log</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-xs">
            <thead>
              <tr className="border-b border-white/6">
                {["Time", "Source IP", "Volume", "Destination", "Duration", "Correlated Txn", "Risk"].map((h) => (
                  <th key={h} className="text-left font-semibold uppercase tracking-wider text-slate-500 py-2 px-3 first:pl-0 text-[10px]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hndlEvents.map((ev, i) => (
                <tr key={i} className="border-b border-white/4 hover:bg-white/3 transition-colors">
                  <td className="py-2.5 px-3 pl-0 font-mono text-slate-400">{ev.time}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-300">{ev.sourceIp}</td>
                  <td className="py-2.5 px-3 font-medium text-white">{ev.volume}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-400 max-w-[160px] truncate">{ev.destination}</td>
                  <td className="py-2.5 px-3 text-slate-400">{ev.duration}</td>
                  <td className="py-2.5 px-3 text-slate-300">{ev.correlatedTxn}</td>
                  <td className="py-2.5 px-3">
                    <Badge
                      className={cn(
                        "text-[10px]",
                        ev.risk === "Critical" ? "text-red-400 bg-red-500/10 border-red-500/20" :
                        ev.risk === "High"     ? "text-amber-400 bg-amber-500/10 border-amber-500/20" :
                        "text-yellow-400 bg-yellow-500/10 border-yellow-500/20"
                      )}
                    >
                      {ev.risk === "Critical" ? "🔴" : ev.risk === "High" ? "🟠" : "🟡"} {ev.risk}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
