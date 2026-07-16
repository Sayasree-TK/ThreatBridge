"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string;
  rawValue?: number;
  icon: ReactNode;
  iconColor?: string;
  trend: string;
  trendColor?: string;
  sparkline?: ReactNode;
  delay?: number;
  className?: string;
}

function AnimatedNumber({ target }: { target: number }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) =>
    Math.round(v).toLocaleString("en-IN")
  );

  useEffect(() => {
    const controls = animate(count, target, { duration: 1.5, ease: "easeOut" });
    return controls.stop;
  }, [count, target]);

  return <motion.span>{rounded}</motion.span>;
}

export function KpiCard({
  title,
  value,
  rawValue,
  icon,
  iconColor = "text-blue-400",
  trend,
  trendColor = "text-slate-500",
  sparkline,
  delay = 0,
  className,
}: KpiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ scale: 1.01 }}
      className={cn("glass-card p-5 flex flex-col gap-3", className)}
    >
      <div className="flex items-start justify-between">
        <div className="text-sm text-slate-400 font-medium">{title}</div>
        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center bg-white/5", iconColor)}>
          {icon}
        </div>
      </div>

      <div className="text-2xl font-bold text-white tabular-nums">
        {rawValue !== undefined ? <AnimatedNumber target={rawValue} /> : value}
      </div>

      <div className="flex items-center justify-between">
        <span className={cn("text-xs", trendColor)}>{trend}</span>
        {sparkline && <div className="opacity-70">{sparkline}</div>}
      </div>
    </motion.div>
  );
}
