"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { scoreColor, severityColor } from "@/lib/utils";
import { initialCorrelationRows, generateCorrelationRow } from "@/lib/data";
import type { CorrelationRow } from "@/lib/types";
import type { Alert } from "@/lib/types";
import { alerts } from "@/lib/data";

interface CorrelationTableProps {
  onRowClick: (alert: Alert) => void;
}

export function CorrelationTable({ onRowClick }: CorrelationTableProps) {
  const [rows, setRows] = useState<CorrelationRow[]>(initialCorrelationRows);

  // Add new row every 8 seconds
  useEffect(() => {
    const id = setInterval(() => {
      setRows((prev) => [generateCorrelationRow(), ...prev.slice(0, 19)]);
    }, 8000);
    return () => clearInterval(id);
  }, []);

  const columns: ColumnDef<CorrelationRow>[] = [
    {
      accessorKey: "time",
      header: "Time",
      cell: ({ getValue }) => (
        <span className="font-mono text-xs text-slate-400">{getValue<string>()}</span>
      ),
    },
    {
      accessorKey: "userId",
      header: "User ID",
      cell: ({ getValue }) => (
        <Badge className="font-mono text-[10px] bg-white/5 border-white/10 text-slate-300">
          {getValue<string>()}
        </Badge>
      ),
    },
    {
      accessorKey: "securityEvent",
      header: "Security Event",
      cell: ({ getValue }) => {
        const v = getValue<string>();
        return (
          <span className="text-xs text-slate-300 truncate max-w-[220px] block" title={v}>
            {v.length > 40 ? v.slice(0, 40) + "…" : v}
          </span>
        );
      },
    },
    {
      accessorKey: "transaction",
      header: "Transaction",
      cell: ({ getValue }) => (
        <span className="text-xs text-slate-300 font-mono">{getValue<string>()}</span>
      ),
    },
    {
      accessorKey: "score",
      header: "Score",
      cell: ({ getValue }) => {
        const v = getValue<number>();
        return (
          <Badge className={`font-mono text-xs ${scoreColor(v)}`}>
            {v.toFixed(2)}
          </Badge>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ getValue }) => {
        const v = getValue<string>();
        return (
          <Badge className={`text-xs ${severityColor(v)}`}>{v}</Badge>
        );
      },
    },
  ];

  const table = useReactTable({ data: rows, columns, getCoreRowModel: getCoreRowModel() });

  const handleRowClick = (row: CorrelationRow) => {
    const match = alerts.find((a) => a.userId === row.userId) ?? alerts[0];
    onRowClick(match);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-sm">
        <thead>
          <tr className="border-b border-white/6">
            {table.getHeaderGroups().map((hg) =>
              hg.headers.map((h) => (
                <th
                  key={h.id}
                  className="text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500 py-2 px-3 first:pl-0 last:pr-0"
                >
                  {flexRender(h.column.columnDef.header, h.getContext())}
                </th>
              ))
            )}
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {table.getRowModel().rows.map((row, i) => (
              <motion.tr
                key={row.original.time + row.original.userId + i}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
                onClick={() => handleRowClick(row.original)}
                className="border-b border-white/4 hover:bg-white/3 cursor-pointer transition-colors"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="py-2.5 px-3 first:pl-0 last:pr-0">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}
