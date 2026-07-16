"use client";

import { motion } from "framer-motion";
import { X, Eye, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ShapBar } from "@/components/ShapBar";
import { severityColor } from "@/lib/utils";
import type { Alert } from "@/lib/types";

interface AlertCardProps {
  alert: Alert;
  onDismiss: (id: string) => void;
  onInvestigate: () => void;
}

export function AlertCard({ alert, onDismiss, onInvestigate }: AlertCardProps) {
  const handleDismiss = () => {
    onDismiss(alert.id);
    toast.info(`Alert ${alert.id} dismissed from queue.`);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      className="glass-card p-5 flex flex-col gap-4"
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className={`font-mono text-xs ${severityColor(alert.severity)}`}>
            {alert.id}
          </Badge>
          <Badge className={severityColor(alert.severity)}>{alert.severity}</Badge>
          <span className="font-mono text-xs text-slate-500">{alert.timestamp}</span>
          {alert.isNew && (
            <span className="relative flex items-center gap-1 text-[10px] font-bold text-blue-300 bg-blue-500/15 border border-blue-500/30 rounded-md px-1.5 py-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping inline-block" />
              NEW
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onInvestigate}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Investigate
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDismiss}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/8 transition-colors"
            aria-label="Dismiss alert"
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold text-white leading-snug">{alert.title}</h3>

      {/* Event chain */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {alert.chain.map((step, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] text-slate-300 bg-white/5 border border-white/8 rounded-md px-2 py-1">
              {step}
            </span>
            {i < alert.chain.length - 1 && (
              <ArrowRight className="w-3 h-3 text-slate-600 shrink-0" />
            )}
          </div>
        ))}
      </div>

      {/* SHAP label */}
      <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
        Why this alert fired (SHAP Analysis)
      </div>

      {/* SHAP bars */}
      <ShapBar factors={alert.shap} />
    </motion.div>
  );
}
