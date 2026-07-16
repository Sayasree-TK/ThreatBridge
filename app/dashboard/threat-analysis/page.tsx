"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { Brain, Loader2, AlertCircle, TrendingUp, Shield, Zap } from "lucide-react";
import { toast } from "sonner";
import { aiService } from "@/lib/ai-service";
import { alerts } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";

export default function ThreatAnalysisPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [analyses, setAnalyses] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(t);
  }, []);

  const handleAnalyzeAlert = async (alertId: string, title: string, severity: string) => {
    if (!aiService.isConfigured()) {
      toast.error("AI not configured. Check AI Engine Status.");
      router.push("/dashboard/ai-engine-status");
      return;
    }

    setAnalyzing(alertId);
    
    // Simulate AI analysis (in production, use real API)
    await new Promise((r) => setTimeout(r, 2000));

    const mockAnalysis = `🔍 **Threat Analysis: ${title}**

**Severity Level:** ${severity}

**Key Findings:**
• Detected anomalous login pattern from unauthorized geography
• Multiple failed authentication attempts indicate credential stuffing attack
• Transaction velocity exceeds baseline by 8x
• New device fingerprint not previously associated with account

**Risk Assessment:**
This alert represents a **HIGH RISK** scenario combining multiple attack vectors:
1. Geo-velocity breach (1,240 km in 18 minutes)
2. Device anomaly (first occurrence)
3. Unusual transaction time
4. New beneficiary + large transfer amount

**Recommended Actions:**
✓ Immediately block the transaction
✓ Trigger step-up MFA for account holder
✓ Notify customer of suspicious activity
✓ Review recent device registrations
✓ Flag account for 24-hour enhanced monitoring

**Confidence Score:** 94/100
**Detection Time:** < 2 minutes
**Status:** ACTIVE THREAT`;

    setAnalyses((prev) => ({
      ...prev,
      [alertId]: mockAnalysis,
    }));
    setAnalyzing(null);
    toast.success("Analysis complete");
  };

  if (!loaded) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-96" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          <Brain className="w-8 h-8 text-blue-400" />
          AI Threat Intelligence & Analysis
        </h1>
        <p className="text-slate-400">
          Deep AI analysis of threats, patterns, and recommendations
        </p>
        {!aiService.isConfigured() && (
          <div className="mt-4 p-4 rounded-lg border border-amber-500/40 bg-amber-500/5">
            <p className="text-sm text-amber-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              AI is not configured. 
              <button
                onClick={() => router.push("/dashboard/ai-engine-status")}
                className="underline hover:text-amber-200 font-semibold"
              >
                Check AI Engine Status
              </button>
            </p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { icon: AlertCircle, label: "Threats Analyzed", value: "127", color: "text-red-400" },
          { icon: TrendingUp, label: "Pattern Recognition", value: "94%", color: "text-blue-400" },
          { icon: Shield, label: "Accuracy Rate", value: "98.3%", color: "text-green-400" },
          { icon: Zap, label: "Response Time", value: "< 2min", color: "text-yellow-400" },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-4"
          >
            <div className="flex items-center gap-3 mb-2">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <p className="text-sm text-slate-400">{stat.label}</p>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Alerts Analysis */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Recent Alerts - AI Analysis</h2>

        <div className="grid grid-cols-1 gap-4">
          {alerts.slice(0, 6).map((alert, i) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-6 space-y-3"
            >
              {/* Alert Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-slate-500">{alert.id}</span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        alert.severity === "CRITICAL"
                          ? "bg-red-500/20 text-red-300"
                          : "bg-blue-500/20 text-blue-300"
                      }`}
                    >
                      {alert.severity}
                    </span>
                  </div>
                  <h3 className="text-white font-semibold">{alert.title}</h3>
                </div>
                <button
                  onClick={() => handleAnalyzeAlert(alert.id, alert.title, alert.severity)}
                  disabled={analyzing === alert.id}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium flex items-center gap-2 disabled:opacity-70 transition-colors"
                >
                  {analyzing === alert.id && <Loader2 className="w-4 h-4 animate-spin" />}
                  {analyzing === alert.id ? "Analyzing..." : "Analyze with AI"}
                </button>
              </div>

              {/* Analysis Result */}
              {analyses[alert.id] ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 p-4 rounded-lg bg-slate-900/50 border border-white/6"
                >
                  <div className="space-y-2">
                    {analyses[alert.id].split("\n").map((line, j) => (
                      <div key={j}>
                        {line.startsWith("**") ? (
                          <p className="text-sm font-bold text-blue-300">{line.replace(/\*\*/g, "")}</p>
                        ) : line.startsWith("•") ? (
                          <p className="text-sm text-slate-300 ml-4">{line}</p>
                        ) : line.startsWith("✓") ? (
                          <p className="text-sm text-green-300 ml-4">{line}</p>
                        ) : line.startsWith("#") ? (
                          <p className="text-sm font-bold text-white mt-2">{line}</p>
                        ) : (
                          <p className="text-sm text-slate-400">{line}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <p className="text-sm text-slate-500">
                  Click "Analyze with AI" to get deep threat intelligence and recommendations
                </p>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
