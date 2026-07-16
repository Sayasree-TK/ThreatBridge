import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatIndianNumber(n: number): string {
  return n.toLocaleString("en-IN");
}

export function severityColor(severity: string): string {
  switch (severity) {
    case "CRITICAL": return "text-red-400 bg-red-500/10 border-red-500/30";
    case "HIGH":     return "text-amber-400 bg-amber-500/10 border-amber-500/30";
    case "MEDIUM":   return "text-blue-400 bg-blue-500/10 border-blue-500/30";
    case "LOW":      return "text-green-400 bg-green-500/10 border-green-500/30";
    case "RESOLVED": return "text-slate-400 bg-slate-500/10 border-slate-500/30";
    default:         return "text-slate-400 bg-slate-500/10 border-slate-500/30";
  }
}

export function scoreColor(score: number): string {
  if (score >= 0.9) return "text-red-400 bg-red-500/10 border-red-500/30";
  if (score >= 0.7) return "text-amber-400 bg-amber-500/10 border-amber-500/30";
  return "text-blue-400 bg-blue-500/10 border-blue-500/30";
}
