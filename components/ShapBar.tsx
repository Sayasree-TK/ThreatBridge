"use client";

import { motion } from "framer-motion";
import type { ShapFactor } from "@/lib/types";

const barColors = ["#ef4444", "#f59e0b", "#ca8a04", "#64748b"];

interface ShapBarProps {
  factors: ShapFactor[];
  showDescription?: boolean;
  delay?: number;
}

export function ShapBar({ factors, showDescription = false, delay = 0 }: ShapBarProps) {
  return (
    <div className="space-y-2">
      {factors.map((factor, i) => (
        <div key={factor.label} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium truncate pr-2">{factor.label}</span>
            <span className="text-slate-400 tabular-nums shrink-0">{factor.percentage}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: barColors[i % barColors.length] }}
              initial={{ width: 0 }}
              animate={{ width: `${factor.percentage}%` }}
              transition={{
                duration: 0.8,
                delay: delay + i * 0.1,
                type: "spring",
                stiffness: 80,
              }}
            />
          </div>
          {showDescription && factor.description && (
            <p className="text-[11px] text-slate-500 leading-relaxed pt-0.5">
              {factor.description}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
