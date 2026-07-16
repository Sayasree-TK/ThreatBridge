"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { Zap, Plus, Trash2, Edit2, Loader2, CheckCircle, AlertCircle, Brain } from "lucide-react";
import { toast } from "sonner";
import { aiService } from "@/lib/ai-service";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  condition: string;
  action: string;
  enabled: boolean;
  createdAt: string;
  aiGenerated: boolean;
}

export default function AutomationPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [rules, setRules] = useState<AutomationRule[]>([
    {
      id: "RULE-001",
      name: "Geo-Anomaly Block",
      trigger: "Alert Severity = CRITICAL",
      condition: "Geo-distance > 1000km in < 30min",
      action: "Block transaction & notify user",
      enabled: true,
      createdAt: "2026-07-15",
      aiGenerated: false,
    },
    {
      id: "RULE-002",
      name: "High-Velocity Transfer Hold",
      trigger: "High Transaction Velocity",
      condition: "More than 5 transfers in 5 minutes",
      action: "Hold all transfers & trigger MFA",
      enabled: true,
      createdAt: "2026-07-14",
      aiGenerated: false,
    },
  ]);
  const [showNewRule, setShowNewRule] = useState(false);
  const [generatingRule, setGeneratingRule] = useState(false);
  const [newRuleData, setNewRuleData] = useState({
    name: "",
    trigger: "",
    condition: "",
    action: "",
  });

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(t);
  }, []);

  const handleGenerateRule = async () => {
    if (!newRuleData.name || !newRuleData.trigger) {
      toast.error("Name and trigger are required");
      return;
    }

    if (!aiService.isConfigured()) {
      toast.error("AI not configured. Configure API key in Settings.");
      return;
    }

    setGeneratingRule(true);
    
    // Simulate AI rule generation
    await new Promise((r) => setTimeout(r, 2000));

    const aiGeneratedRule: AutomationRule = {
      id: `RULE-${String(rules.length + 1).padStart(3, "0")}`,
      name: newRuleData.name,
      trigger: newRuleData.trigger,
      condition: newRuleData.condition || "AI-defined conditions",
      action: newRuleData.action || "AI-recommended actions",
      enabled: false,
      createdAt: new Date().toISOString().split("T")[0],
      aiGenerated: true,
    };

    setRules((prev) => [aiGeneratedRule, ...prev]);
    setGeneratingRule(false);
    setShowNewRule(false);
    setNewRuleData({ name: "", trigger: "", condition: "", action: "" });
    toast.success("Automation rule generated with AI");
  };

  const handleAddRule = () => {
    if (!newRuleData.name || !newRuleData.trigger || !newRuleData.condition || !newRuleData.action) {
      toast.error("All fields are required");
      return;
    }

    const newRule: AutomationRule = {
      id: `RULE-${String(rules.length + 1).padStart(3, "0")}`,
      name: newRuleData.name,
      trigger: newRuleData.trigger,
      condition: newRuleData.condition,
      action: newRuleData.action,
      enabled: false,
      createdAt: new Date().toISOString().split("T")[0],
      aiGenerated: false,
    };

    setRules((prev) => [newRule, ...prev]);
    setShowNewRule(false);
    setNewRuleData({ name: "", trigger: "", condition: "", action: "" });
    toast.success("Automation rule added");
  };

  const toggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const deleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    toast.success("Rule deleted");
  };

  if (!loaded) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-96" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            <Zap className="w-8 h-8 text-yellow-400" />
            Automation Rules
          </h1>
          <p className="text-slate-400">
            Create AI-powered rules for automatic threat response and mitigation
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowNewRule(true)}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Rule
        </motion.button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Total Rules", value: rules.length },
          { label: "Enabled", value: rules.filter((r) => r.enabled).length },
          { label: "AI-Generated", value: rules.filter((r) => r.aiGenerated).length },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-4"
          >
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Rules List */}
      <div className="space-y-3">
        {rules.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <p className="text-slate-400">No automation rules created yet</p>
          </div>
        ) : (
          rules.map((rule, i) => (
            <motion.div
              key={rule.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`glass-card p-4 border transition-all ${
                rule.enabled ? "border-blue-500/40 bg-blue-500/5" : "border-white/6"
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={rule.enabled}
                  onChange={() => toggleRule(rule.id)}
                  className="w-5 h-5 rounded mt-1 cursor-pointer"
                />

                {/* Rule Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-white font-bold">{rule.name}</h3>
                    {rule.aiGenerated && (
                      <Badge className="text-[10px] bg-purple-500/20 border-purple-500/40 text-purple-300 flex items-center gap-1">
                        <Brain className="w-3 h-3" />
                        AI-Generated
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500 text-xs">Trigger</p>
                      <p className="text-slate-300">{rule.trigger}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs">Condition</p>
                      <p className="text-slate-300">{rule.condition}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs">Action</p>
                      <p className="text-slate-300">{rule.action}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-2">Created: {rule.createdAt}</p>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => deleteRule(rule.id)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* New Rule Modal */}
      <AnimatePresence>
        {showNewRule && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card w-full max-w-2xl p-6 space-y-4"
            >
              <h3 className="text-xl font-bold text-white">Create Automation Rule</h3>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                <div>
                  <label className="text-sm font-medium text-slate-400 block mb-1.5">
                    Rule Name
                  </label>
                  <input
                    type="text"
                    value={newRuleData.name}
                    onChange={(e) => setNewRuleData({ ...newRuleData, name: e.target.value })}
                    placeholder="e.g., Geo-Anomaly Block"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-blue-500/40"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-400 block mb-1.5">
                    Trigger Event
                  </label>
                  <input
                    type="text"
                    value={newRuleData.trigger}
                    onChange={(e) => setNewRuleData({ ...newRuleData, trigger: e.target.value })}
                    placeholder="e.g., Alert Severity = CRITICAL"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-blue-500/40"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-400 block mb-1.5">
                    Condition (Optional - AI can generate)
                  </label>
                  <input
                    type="text"
                    value={newRuleData.condition}
                    onChange={(e) => setNewRuleData({ ...newRuleData, condition: e.target.value })}
                    placeholder="e.g., Geo-distance > 1000km"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-blue-500/40"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-400 block mb-1.5">
                    Action (Optional - AI can generate)
                  </label>
                  <input
                    type="text"
                    value={newRuleData.action}
                    onChange={(e) => setNewRuleData({ ...newRuleData, action: e.target.value })}
                    placeholder="e.g., Block transaction & notify user"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-blue-500/40"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => setShowNewRule(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 font-medium"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleGenerateRule}
                  disabled={generatingRule}
                  className="flex-1 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {generatingRule && <Loader2 className="w-4 h-4 animate-spin" />}
                  {generatingRule ? "Generating..." : "Generate with AI"}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddRule}
                  className="flex-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium"
                >
                  Create Rule
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
