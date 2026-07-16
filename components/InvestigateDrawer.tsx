"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { FileText, ExternalLink, CheckCircle, Loader2, Eye, Brain } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ShapBar } from "@/components/ShapBar";
import { EventTimeline } from "@/components/EventTimeline";
import { severityColor } from "@/lib/utils";
import type { Alert } from "@/lib/types";

interface InvestigateDrawerProps {
  alert: Alert | null;
  open: boolean;
  onClose: () => void;
}

type ActionState = "idle" | "loading" | "done";

export function InvestigateDrawer({ alert, open, onClose }: InvestigateDrawerProps) {
  const router = useRouter();
  const [blockState, setBlockState] = useState<ActionState>("idle");
  const [mfaState, setMfaState] = useState<ActionState>("idle");
  const [flagState, setFlagState] = useState<ActionState>("idle");
  const [viewingAccount, setViewingAccount] = useState(false);
  const [aiExplaining, setAiExplaining] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);

  const handleBlock = async () => {
    if (!alert) return;
    setBlockState("loading");
    await new Promise((r) => setTimeout(r, 1200));
    setBlockState("done");
    toast.error(`Transaction ${alert.id} blocked. Funds held pending review.`);
  };

  const handleMfa = () => {
    if (!alert) return;
    setMfaState("done");
    toast.warning(`MFA challenge sent to ${alert.userId}'s registered mobile.`);
  };

  const handleFlag = () => {
    if (!alert) return;
    setFlagState("done");
    toast.info(`Alert ${alert.id} escalated to Level 2 SOC analyst.`);
  };

  const handleViewAccount = async () => {
    if (!alert) return;
    setViewingAccount(true);
    toast.info(`Opening account ${alert.relatedAccount} in core banking system…`);
    await new Promise((r) => setTimeout(r, 1500));
    setViewingAccount(false);
    onClose();
    router.push("/customer");
  };

  const handleAiExplanation = async () => {
    if (!alert) return;
    setAiExplaining(true);

    const mockExplanation = `🤖 **AI-Powered Alert Explanation**

**What happened:**
This alert was triggered by a combination of anomalous signals that deviate significantly from the account holder's normal behavior pattern.

**Why it's concerning:**
1. **Geo-Velocity Anomaly**: Login from Karachi, Pakistan just 18 minutes after Pune, India session
2. **Device Fingerprint Mismatch**: New device not previously associated with account
3. **Authentication Failures**: Three consecutive failed login attempts - credential stuffing signature
4. **Rapid High-Value Transfer**: Large transfer to new beneficiary within minutes

**AI Recommendation:**
✓ IMMEDIATE ACTION REQUIRED
1. Block transaction NOW (< 30 sec window)
2. Trigger multi-factor authentication reset
3. Notify account holder immediately
4. Flag for forensic investigation

**Confidence Score:** 94/100`;

    await new Promise((r) => setTimeout(r, 2000));
    setAiExplaining(false);
    setAiExplanation(mockExplanation);
  };

  const handleReport = () => {
    const ref = Math.floor(Math.random() * 900000 + 100000);
    const ts = Date.now();
    toast.success(`Incident report IR-${ts} generated. Ref: IR-${ref}`);
  };

  const handleCert = () => {
    const num = Math.floor(Math.random() * 9000 + 1000);
    toast.info(`Escalation initiated. Case: CERT-2026-${num}`);
  };

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent side="right" className="w-[680px] max-w-full overflow-y-auto p-0 bg-[#0d1629] border-l border-white/10">
        {alert && (
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 30 }}
            className="flex flex-col h-full"
          >
            {/* Header */}
            <div className="p-6 pb-4 border-b border-white/6">
              <div className="flex items-center gap-2 flex-wrap mb-3">
                <Badge className={`font-mono text-xs ${severityColor(alert.severity)}`}>{alert.id}</Badge>
                <Badge className={severityColor(alert.severity)}>{alert.severity}</Badge>
                <span className="font-mono text-xs text-slate-500">{alert.timestamp}</span>
              </div>
              <h2 className="text-xl font-bold text-white mb-3">{alert.title}</h2>
              <div className="flex items-center gap-2 text-xs flex-wrap">
                {["Detected", "Investigating", "Resolved"].map((s, i) => (
                  <div key={s} className="flex items-center gap-2">
                    <span className={i === 0 ? "flex items-center gap-1 text-green-400" : i === 1 ? "flex items-center gap-1 text-amber-400" : "text-slate-600"}>
                      {i === 0 && "✓"} {i === 1 && "●"} {s}
                    </span>
                    {i < 2 && <span className="text-slate-600">—</span>}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4">
                {[
                  { label: "Threat Score", value: alert.threatScore.toFixed(2) },
                  { label: "Detection Time", value: "< 2 min" },
                  { label: "Funds at Risk", value: alert.fundsAtRisk },
                ].map((s) => (
                  <div key={s.label} className="glass-card p-3 text-center">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">{s.label}</div>
                    <div className="text-sm font-bold text-white font-mono">{s.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Event Timeline */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Correlated Event Chain</h3>
                <EventTimeline events={alert.timeline} />
              </section>

              <Separator />

              {/* SHAP Deep Dive */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">AI Decision Explanation</h3>
                <ShapBar factors={alert.shap} showDescription delay={0.1} />
              </section>

              <Separator />

              {/* AI Explanation */}
              <section>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAiExplanation}
                  disabled={aiExplaining}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-blue-600/30 border border-blue-500/40 text-blue-300 hover:bg-blue-500/20 transition-colors disabled:opacity-70 mb-4"
                >
                  {aiExplaining && <Loader2 className="w-4 h-4 animate-spin" />}
                  {!aiExplaining && <Brain className="w-4 h-4" />}
                  {aiExplaining ? "Analyzing with AI..." : "Get AI Explanation"}
                </motion.button>

                {aiExplanation && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-3 p-4 rounded-lg bg-slate-900/50 border border-blue-500/20 space-y-2 text-xs text-slate-300"
                  >
                    {aiExplanation.split("\n").map((line, i) => (
                      <div key={i}>
                        {line.includes("**") ? (
                          <p className="font-bold text-blue-300">{line.replace(/\*\*/g, "")}</p>
                        ) : line.startsWith("✓") ? (
                          <p className="text-green-300">{line}</p>
                        ) : line.startsWith("🤖") ? (
                          <p className="font-semibold text-white">{line}</p>
                        ) : (
                          <p>{line}</p>
                        )}
                      </div>
                    ))}
                  </motion.div>
                )}
              </section>

              <Separator />

              {/* SOC Response Actions */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">SOC Response Actions</h3>
                <div className="space-y-2">
                  {/* View Account */}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleViewAccount}
                    disabled={viewingAccount}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-purple-600 hover:bg-purple-500 text-white transition-colors disabled:opacity-70"
                  >
                    {viewingAccount && <Loader2 className="w-4 h-4 animate-spin" />}
                    {!viewingAccount && <Eye className="w-4 h-4" />}
                    {viewingAccount ? "Opening customer portal…" : "View in Customer Portal"}
                  </motion.button>

                  {/* Block */}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleBlock}
                    disabled={blockState !== "idle"}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-red-600 hover:bg-red-500 text-white transition-colors disabled:opacity-70"
                  >
                    {blockState === "loading" && <Loader2 className="w-4 h-4 animate-spin" />}
                    {blockState === "done" && <CheckCircle className="w-4 h-4" />}
                    {blockState === "idle" && "Block transaction immediately"}
                    {blockState === "loading" && "Blocking…"}
                    {blockState === "done" && "Transaction blocked"}
                  </motion.button>

                  {/* MFA */}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleMfa}
                    disabled={mfaState !== "idle"}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 transition-colors disabled:opacity-70"
                  >
                    {mfaState === "done" && <CheckCircle className="w-4 h-4" />}
                    {mfaState === "idle" ? "Force step-up MFA" : "MFA challenge sent"}
                  </motion.button>

                  {/* Flag */}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleFlag}
                    disabled={flagState !== "idle"}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-blue-500/40 text-blue-300 hover:bg-blue-500/10 transition-colors disabled:opacity-70"
                  >
                    {flagState === "done" && <CheckCircle className="w-4 h-4" />}
                    {flagState === "idle" ? "Flag for manual review" : "Escalated to L2 analyst"}
                  </motion.button>
                </div>
              </section>
            </div>

            {/* Footer */}
            <div className="p-6 pt-4 border-t border-white/6 space-y-3">
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleReport}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-white/10 text-slate-300 hover:bg-white/5 transition-colors"
              >
                <FileText className="w-4 h-4" />
                Generate Incident Report
              </motion.button>
              <div className="flex justify-end">
                <button
                  onClick={handleCert}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  Escalate to CERT-In
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </SheetContent>
    </Sheet>
  );
}
