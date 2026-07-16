"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { TimelineEvent } from "@/lib/types";

const sourceColors: Record<string, string> = {
  OSINT: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  IAM: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  AUTH: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  CBS: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  OTP: "bg-green-500/20 text-green-300 border-green-500/30",
  PAYMENT: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  THREATBRIDGE: "bg-red-500/20 text-red-300 border-red-500/30",
  SOC: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  NETWORK: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  SIEM: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  WAF: "bg-rose-500/20 text-rose-300 border-rose-500/30",
  IDS: "bg-red-500/20 text-red-300 border-red-500/30",
  TELCO: "bg-teal-500/20 text-teal-300 border-teal-500/30",
  WEBHOOK: "bg-sky-500/20 text-sky-300 border-sky-500/30",
  "API-GW": "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30",
};

interface EventTimelineProps {
  events: TimelineEvent[];
}

export function EventTimeline({ events }: EventTimelineProps) {
  return (
    <div className="relative space-y-0">
      {/* Vertical line */}
      <div className="absolute left-[7px] top-2 bottom-2 w-px bg-white/8" />

      {events.map((event, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.06, duration: 0.3 }}
          className={cn(
            "relative flex gap-3 pb-4 last:pb-0",
            event.isHighlight && "bg-red-500/5 border border-red-500/20 rounded-xl px-3 pt-2 pb-3 -mx-1 mt-1"
          )}
        >
          {/* Dot */}
          <div
            className={cn(
              "relative z-10 mt-1 w-3.5 h-3.5 rounded-full border-2 shrink-0",
              event.isHighlight
                ? "bg-red-500 border-red-400"
                : "bg-slate-700 border-slate-500"
            )}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs text-slate-400">{event.time}</span>
              <span
                className={cn(
                  "text-[10px] font-medium px-1.5 py-0.5 rounded-md border",
                  sourceColors[event.source] ?? "bg-slate-500/20 text-slate-300 border-slate-500/30"
                )}
              >
                {event.source}
              </span>
            </div>
            <p
              className={cn(
                "text-sm mt-0.5 leading-snug",
                event.isHighlight ? "text-red-200 font-semibold" : "text-slate-300"
              )}
            >
              {event.isHighlight && "🚨 "}
              {event.description}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
