"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCard } from "@/components/AlertCard";
import { InvestigateDrawer } from "@/components/InvestigateDrawer";
import { Skeleton } from "@/components/ui/skeleton";
import { alerts as allAlerts } from "@/lib/data";
import type { Alert, Severity } from "@/lib/types";

type FilterTab = "ALL" | Severity;

const FILTERS: { label: string; value: FilterTab; count: number }[] = [
  { label: "All",      value: "ALL",      count: 10 },
  { label: "Critical", value: "CRITICAL", count: 3 },
  { label: "High",     value: "HIGH",     count: 4 },
  { label: "Medium",   value: "MEDIUM",   count: 3 },
  { label: "Resolved", value: "RESOLVED", count: 1 },
];

export default function AlertsPage() {
  const [loaded, setLoaded] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("ALL");
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(t);
  }, []);

  const handleDismiss = (id: string) => {
    setDismissed((prev) => new Set([...prev, id]));
  };

  const handleInvestigate = (alert: Alert) => {
    setSelectedAlert(alert);
    setDrawerOpen(true);
  };

  const visible = allAlerts.filter((a) => {
    if (dismissed.has(a.id)) return false;
    if (activeFilter === "ALL") return true;
    return a.severity === activeFilter;
  });

  if (!loaded) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-96" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-56" />)}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 space-y-5">
        {/* Filter bar */}
        <div className="flex items-center gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <motion.button
              key={f.value}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveFilter(f.value)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                activeFilter === f.value
                  ? "bg-blue-600 border-blue-500 text-white"
                  : "bg-white/4 border-white/8 text-slate-400 hover:text-slate-200 hover:border-white/15"
              }`}
            >
              {f.label}
              <span className={`ml-1.5 text-[10px] ${activeFilter === f.value ? "text-blue-200" : "text-slate-600"}`}>
                {f.value === "ALL" ? allAlerts.length - dismissed.size : f.count}
              </span>
            </motion.button>
          ))}
        </div>

        {/* Alert grid */}
        <AnimatePresence mode="popLayout">
          {visible.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-10 text-center text-slate-500 text-sm"
            >
              No alerts in this category.
            </motion.div>
          ) : (
            <motion.div
              key="grid"
              layout
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <AnimatePresence>
                {visible.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    onDismiss={handleDismiss}
                    onInvestigate={() => handleInvestigate(alert)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <InvestigateDrawer
        alert={selectedAlert}
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setTimeout(() => setSelectedAlert(null), 300);
        }}
      />
    </>
  );
}
