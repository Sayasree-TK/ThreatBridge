"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, Clock, Zap, BarChart3, Brain } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { LoadingScreen } from "@/components/LoadingScreen";

interface GeminiStatus {
  connected: boolean;
  model: string;
  requestsProcessed: number;
  avgResponseTime: number;
  lastAnalysisTime?: string;
  systemHealth: "healthy" | "degraded" | "error";
  confidenceAverage: number;
  timestamp: string;
  error?: string;
}

export default function AIEngineStatusPage() {
  const [status, setStatus] = useState<GeminiStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchStatus = async () => {
    try {
      const response = await fetch("/api/health/gemini");
      const data = await response.json();
      setStatus(data);
      setLastRefresh(new Date());
    } catch (error) {
      console.error("Failed to fetch Gemini status:", error);
      setStatus({
        connected: false,
        model: "gemini-2.5-pro",
        requestsProcessed: 0,
        avgResponseTime: 0,
        systemHealth: "error",
        confidenceAverage: 0,
        timestamp: new Date().toISOString(),
        error: "Failed to connect to health endpoint",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <LoadingScreen />;
  }

  if (!status) {
    return (
      <div className="p-6">
        <AlertTriangle className="w-8 h-8 text-red-500 mb-2" />
        <p className="text-red-500">Failed to load AI Engine status</p>
      </div>
    );
  }

  const statusColor = status.connected ? "text-green-500" : "text-red-500";
  const healthColor =
    status.systemHealth === "healthy"
      ? "text-green-500"
      : status.systemHealth === "degraded"
        ? "text-yellow-500"
        : "text-red-500";

  const StatCard = ({
    icon: Icon,
    label,
    value,
    unit,
    color,
  }: {
    icon: React.ComponentType<any>;
    label: string;
    value: string | number;
    unit?: string;
    color?: string;
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-[#0a0f1e] border border-white/6 rounded-lg p-6 hover:border-blue-500/20 transition-all"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-sm mb-2">{label}</p>
          <div className="flex items-baseline gap-2">
            <p className={`text-2xl font-bold ${color || "text-white"}`}>{value}</p>
            {unit && <span className="text-slate-500 text-sm">{unit}</span>}
          </div>
        </div>
        <Icon className={`w-6 h-6 ${color || "text-slate-500"}`} />
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <PageHeader
          title="AI Engine Status"
          description="Real-time monitoring of Google Gemini AI service health and performance"
        />

        {/* Connection Status Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-8 p-6 rounded-lg border-2 ${
            status.connected
              ? "bg-green-500/5 border-green-500/20"
              : "bg-red-500/5 border-red-500/20"
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            {status.connected ? (
              <>
                <CheckCircle className="w-6 h-6 text-green-500" />
                <h2 className="text-lg font-semibold text-green-500">
                  Gemini AI Connected
                </h2>
              </>
            ) : (
              <>
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <h2 className="text-lg font-semibold text-red-500">
                  Gemini AI Disconnected
                </h2>
              </>
            )}
          </div>
          <p className="text-slate-300">
            {status.connected
              ? "Google Gemini API is operational and ready for analysis"
              : `Connection failed: ${status.error || "Unknown error"}`}
          </p>
        </motion.div>

        {/* Primary Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={CheckCircle}
            label="Provider Status"
            value={status.connected ? "Connected" : "Disconnected"}
            color={statusColor}
          />
          <StatCard
            icon={Brain}
            label="Model"
            value={status.model.split("-").pop() || status.model}
          />
          <StatCard
            icon={Activity}
            label="System Health"
            value={status.systemHealth.toUpperCase()}
            color={healthColor}
          />
          <StatCard
            icon={BarChart3}
            label="Confidence Average"
            value={(status.confidenceAverage * 100).toFixed(1)}
            unit="%"
            color="text-blue-500"
          />
        </div>

        {/* Performance Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
        >
          <StatCard
            icon={Zap}
            label="Requests Processed"
            value={status.requestsProcessed}
            color="text-purple-500"
          />
          <StatCard
            icon={Clock}
            label="Average Response Time"
            value={status.avgResponseTime.toFixed(0)}
            unit="ms"
            color="text-orange-500"
          />
        </motion.div>

        {/* Metadata Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#0a0f1e] border border-white/6 rounded-lg p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-slate-400 text-sm mb-1">Full Model Name</p>
              <p className="text-white font-mono text-sm break-all">
                {status.model}
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-sm mb-1">Last Analysis</p>
              <p className="text-white font-mono text-sm">
                {status.lastAnalysisTime
                  ? new Date(status.lastAnalysisTime).toLocaleString()
                  : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-sm mb-1">Status Updated</p>
              <p className="text-white font-mono text-sm">
                {new Date(status.timestamp).toLocaleString()}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Info Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-blue-500/5 border border-blue-500/20 rounded-lg p-4"
        >
          <p className="text-slate-300 text-sm">
            <span className="font-semibold text-blue-400">ℹ️ Note:</span> This
            dashboard displays real-time status of the Google Gemini AI service.
            All AI configuration is managed automatically via environment
            variables. No manual configuration is required or available.
          </p>
        </motion.div>

        {/* Auto-refresh indicator */}
        <div className="mt-6 text-center text-slate-500 text-xs">
          Last updated: {lastRefresh.toLocaleTimeString()} (auto-refreshes every
          10 seconds)
        </div>
      </div>
    </div>
  );
}
