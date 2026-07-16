"use client";

import { use, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowLeft, Brain, Loader2, CheckCircle, ChevronUp, ChevronDown, Eye } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { clusterDetails } from "@/lib/data";
import { severityColor } from "@/lib/utils";
import type { ClusterMember } from "@/lib/types";

function DarkTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <div className="text-slate-400">Day {label}</div>
      <div className="text-blue-300 font-bold">{payload[0].value} accounts</div>
    </div>
  );
}

export default function ClusterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  
  // ALL hooks must be declared BEFORE any conditional return
  const [loaded, setLoaded] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([{ id: "riskScore", desc: true }]);
  const [freezeState, setFreezeState]   = useState<"idle" | "loading" | "done">("idle");
  const [sarState, setSarState]         = useState<"idle" | "done">("idle");
  const [alertState, setAlertState]     = useState<"idle" | "done">("idle");

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(t);
  }, []);

  // Data lookup (not a hook)
  const detail = clusterDetails[id.toLowerCase()];

  // Define columns with useMemo before any conditional return
  const columns = useMemo<ColumnDef<ClusterMember>[]>(() => [
    { accessorKey: "accountId",  header: "Account ID",  cell: ({ getValue }) => <span className="font-mono text-xs text-white">{getValue<string>()}</span> },
    { accessorKey: "bank",       header: "Bank",        cell: ({ getValue }) => <span className="text-xs text-slate-300">{getValue<string>()}</span> },
    { accessorKey: "city",       header: "City",        cell: ({ getValue }) => <span className="text-xs text-slate-400">{getValue<string>()}</span> },
    { accessorKey: "txnCount",   header: "Txn Count",   cell: ({ getValue }) => <span className="text-xs text-slate-300 tabular-nums">{getValue<number>()}</span> },
    { accessorKey: "amount",     header: "Amount",      cell: ({ getValue }) => <span className="text-xs font-mono text-white">{getValue<string>()}</span> },
    { accessorKey: "role",       header: "Role in Ring",
      cell: ({ getValue }) => {
        const v = getValue<string>();
        const color = v === "Aggregator" ? "text-red-400 bg-red-500/10 border-red-500/20"
          : v === "Collector" ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
          : v === "Layerer"   ? "text-blue-400 bg-blue-500/10 border-blue-500/20"
          : "text-slate-400 bg-slate-500/10 border-slate-500/20";
        return <Badge className={`text-[10px] ${color}`}>{v}</Badge>;
      },
    },
    {
      accessorKey: "riskScore",
      header: "Risk Score",
      cell: ({ getValue }) => {
        const v = getValue<number>();
        return (
          <div className="flex items-center gap-2 min-w-[80px]">
            <div className="flex-1 h-1.5 rounded-full bg-white/8 overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${v}%`, background: v >= 80 ? "#ef4444" : v >= 60 ? "#f59e0b" : "#3b82f6" }} />
            </div>
            <span className="text-xs font-mono text-white w-6 text-right">{v}</span>
          </div>
        );
      },
    },
    {
      id: "action",
      header: "Action",
      cell: ({ row }) => (
        <button
          onClick={async () => {
            toast.info(`Opening account ${row.original.accountId} in core banking system…`);
            await new Promise((r) => setTimeout(r, 1500));
            // Store account context in sessionStorage for customer portal
            sessionStorage.setItem("viewingAccount", JSON.stringify({
              accountId: row.original.accountId,
              bank: row.original.bank,
              city: row.original.city,
              amount: row.original.amount,
            }));
            router.push("/customer");
          }}
          className="text-xs text-blue-400 hover:text-blue-300 transition-colors font-medium flex items-center gap-1"
        >
          <Eye className="w-3 h-3" />
          View
        </button>
      ),
    },
  ], [router]);

  // useReactTable MUST be called before any conditional return
  const table = useReactTable({
    data: detail?.members ?? [],
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  // Conditional renders AFTER all hooks
  if (!loaded) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-16" />
        <div className="grid grid-cols-4 gap-4"><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="p-6">
        <Link href="/dashboard/fraud" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> Fraud Patterns
        </Link>
        <div className="glass-card p-10 text-center text-slate-500">
          Cluster not found.
        </div>
      </div>
    );
  }

  const growthChartData = detail.growthData.map((v, i) => ({ day: i + 1, accounts: v }));

  const handleFreeze = async () => {
    setFreezeState("loading");
    await new Promise((r) => setTimeout(r, 1200));
    setFreezeState("done");
    const ref = Date.now();
    toast.error(`${detail.accountsInRing} accounts in ${detail.id} flagged for freeze. Ref: FRZ-${ref}`);
  };

  const handleSar = () => {
    setSarState("done");
    const num = Math.floor(Math.random() * 90000 + 10000);
    toast.warning(`SAR-2026-${num} generated. Filing with FIU-IND under PMLA Section 12.`);
  };

  const handleAlert = () => {
    setAlertState("done");
    const num = Math.floor(Math.random() * 90000 + 10000);
    toast.info(`FIU-IND notified. SWIFT MT996 sent to correspondent banks. Case: FIU-2026-${num}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6"
    >
      {/* Back nav */}
      <Link
        href="/dashboard/fraud"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Fraud Patterns
      </Link>

      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <Badge className="font-mono text-sm bg-white/5 border-white/10 text-white">{detail.id}</Badge>
        <Badge className={severityColor(detail.status)}>{detail.status}</Badge>
        <span className="text-sm text-slate-400">{detail.region}</span>
        <span className="text-xs text-slate-600">Updated {detail.updatedAt}</span>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Accounts in Ring", value: String(detail.accountsInRing), sub: "accounts enrolled" },
          { label: "Total Exposure",   value: detail.totalExposure,           sub: "funds at risk" },
          { label: "Risk Score",       value: `${detail.riskScore} / 100`,    sub: "model confidence" },
          { label: "Days Active",      value: String(detail.daysActive),      sub: "days since first activity" },
        ].map((k) => (
          <div key={k.label} className="glass-card p-4">
            <div className="text-xs text-slate-500 mb-1">{k.label}</div>
            <div className="text-xl font-bold text-white font-mono">{k.value}</div>
            <div className="text-[11px] text-slate-600 mt-0.5">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Member accounts table */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Member Accounts</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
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
                <tr key={row.id} className="border-b border-white/4 hover:bg-white/3 transition-colors">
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

      {/* Fund flow diagram */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-5">Fund Flow Diagram</h3>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {[
            { label: "Source Accounts",          sub: "Multiple banks",                color: "border-blue-500/40 bg-blue-500/8" },
            { label: `Collector Layer\n(${detail.accountsInRing} accounts)`, sub: detail.region, color: "border-amber-500/40 bg-amber-500/8" },
            { label: "Aggregator",               sub: "Single node",                   color: "border-red-500/40 bg-red-500/8" },
            { label: "RTGS Exit",                sub: detail.totalExposure,            color: "border-purple-500/40 bg-purple-500/8" },
          ].map((node, i) => (
            <div key={node.label} className="flex items-center gap-3">
              <div className={`glass-card border ${node.color} px-4 py-3 text-center min-w-[120px]`}>
                <div className="text-xs font-semibold text-white whitespace-pre-line">{node.label}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{node.sub}</div>
              </div>
              {i < 3 && (
                <div className="flex flex-col items-center gap-0.5">
                  <svg width={40} height={20}>
                    <defs>
                      <marker id={`arrow-${i}`} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                        <path d="M0,0 L0,6 L6,3 z" fill="#3b82f6" />
                      </marker>
                    </defs>
                    <motion.line
                      x1="4" y1="10" x2="34" y2="10"
                      stroke="#3b82f6" strokeWidth="1.5"
                      markerEnd={`url(#arrow-${i})`}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1, delay: i * 0.3, repeat: Infinity, repeatDelay: 2 }}
                    />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Growth timeline */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">
          Ring Growth — Accounts Enrolled Over Time
        </h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={growthChartData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.08} />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} label={{ value: "Days", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
            <Tooltip content={<DarkTooltip />} />
            <Line type="monotone" dataKey="accounts" stroke="#3b82f6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* AI analysis */}
      <div className="glass-card p-6 border-l-[3px] border-purple-500">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="w-5 h-5 text-purple-400" />
          <h3 className="text-sm font-semibold text-white">AI Pattern Analysis</h3>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed mb-3">{detail.aiAnalysis}</p>
        <p className="text-xs text-slate-500">
          Model confidence: <span className="text-purple-300 font-medium">{detail.modelConfidence}</span>
        </p>
      </div>

      {/* Action buttons */}
      <div className="space-y-2 pb-6">
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleFreeze}
          disabled={freezeState !== "idle"}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-500 text-white transition-colors disabled:opacity-70"
        >
          {freezeState === "loading" && <Loader2 className="w-4 h-4 animate-spin" />}
          {freezeState === "done"    && <CheckCircle className="w-4 h-4" />}
          {freezeState === "idle"    && `Freeze all ${detail.accountsInRing} accounts`}
          {freezeState === "loading" && "Freezing accounts…"}
          {freezeState === "done"    && "Accounts frozen — pending review"}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSar}
          disabled={sarState !== "idle"}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 transition-colors disabled:opacity-70"
        >
          {sarState === "done" && <CheckCircle className="w-4 h-4" />}
          {sarState === "idle" ? "Generate SAR report" : "SAR filed with FIU-IND"}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAlert}
          disabled={alertState !== "idle"}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border border-blue-500/40 text-blue-300 hover:bg-blue-500/10 transition-colors disabled:opacity-70"
        >
          {alertState === "done" && <CheckCircle className="w-4 h-4" />}
          {alertState === "idle" ? "Alert FIU-IND + SWIFT" : "FIU-IND notified — SWIFT MT996 sent"}
        </motion.button>
      </div>
    </motion.div>
  );
}
