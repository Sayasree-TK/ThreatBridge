"use client";

import { motion } from "framer-motion";
import { AlertCircle, CheckCircle } from "lucide-react";

interface QuantumGaugeProps {
  score: number; // 0-100
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function QuantumGauge({ score, label = "Quantum Vulnerability Score", size = "lg" }: QuantumGaugeProps) {
  // Calculate angle: 180 degrees for full arc (0-100)
  const angle = (score / 100) * 180 - 90;

  // Determine color based on score
  const getColor = () => {
    if (score >= 80) return { bg: "from-red-600 to-orange-600", text: "text-red-400" };
    if (score >= 60) return { bg: "from-orange-600 to-yellow-600", text: "text-orange-400" };
    if (score >= 40) return { bg: "from-yellow-600 to-blue-600", text: "text-yellow-400" };
    return { bg: "from-blue-600 to-green-600", text: "text-green-400" };
  };

  const getSizeClasses = () => {
    switch (size) {
      case "sm":
        return { container: "w-32 h-32", text: "text-xl", icon: "w-4 h-4" };
      case "md":
        return { container: "w-48 h-48", text: "text-3xl", icon: "w-5 h-5" };
      case "lg":
      default:
        return { container: "w-64 h-64", text: "text-5xl", icon: "w-6 h-6" };
    }
  };

  const colorClasses = getColor();
  const sizeClasses = getSizeClasses();

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Gauge Container */}
      <div className={`${sizeClasses.container} relative flex items-center justify-center`}>
        {/* Background arc */}
        <svg
          className="absolute inset-0"
          viewBox="0 0 200 200"
          style={{ transform: "rotate(90deg)" }}
        >
          {/* Background arc */}
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
            strokeDasharray={`${Math.PI * 90} ${Math.PI * 180}`}
          />
          {/* Progress arc */}
          <motion.circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="8"
            strokeDasharray={`${(Math.PI * 90 * score) / 100} ${Math.PI * 180}`}
            initial={{ strokeDasharray: `0 ${Math.PI * 180}` }}
            animate={{ strokeDasharray: `${(Math.PI * 90 * score) / 100} ${Math.PI * 180}` }}
            transition={{ duration: 1, ease: "easeInOut" }}
          />
          {/* Gradient definition */}
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colorClasses.bg.split(" ")[1].replace("to-", "")} />
              <stop offset="100%" stopColor={colorClasses.bg.split(" ")[2]} />
            </linearGradient>
          </defs>
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className={`${sizeClasses.text} font-bold ${colorClasses.text} font-mono`}
          >
            {Math.round(score)}
          </motion.div>
          <span className="text-xs text-slate-500 font-medium">/ 100</span>

          {/* Status icon */}
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {score >= 70 ? (
              <AlertCircle className={`${sizeClasses.icon} text-red-400`} />
            ) : (
              <CheckCircle className={`${sizeClasses.icon} text-green-400`} />
            )}
          </motion.div>
        </div>
      </div>

      {/* Label and description */}
      <div className="text-center">
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="text-xs text-slate-500 mt-1">
          {score >= 80 && "🚨 Critical - Immediate action required"}
          {score >= 60 && score < 80 && "⚠️ High - Plan migration soon"}
          {score >= 40 && score < 60 && "⏱️ Medium - Monitor progress"}
          {score < 40 && "✅ Low - Continue current strategy"}
        </p>
      </div>
    </div>
  );
}
