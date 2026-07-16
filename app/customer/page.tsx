"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Send, Plus, Edit2, Trash2, Eye, EyeOff, CheckCircle, Loader2, Brain, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { aiService } from "@/lib/ai-service";

interface Transaction {
  id: string;
  type: "NEFT" | "RTGS" | "UPI" | "IMPS";
  amount: string;
  beneficiary: string;
  account: string;
  date: string;
  status: "pending" | "completed" | "failed";
  time: string;
}

interface BeneficiaryAccount {
  id: string;
  name: string;
  account: string;
  bank: string;
  ifsc: string;
  status: "active" | "inactive";
}

export default function CustomerPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [showNewTransaction, setShowNewTransaction] = useState(false);
  const [showNewBeneficiary, setShowNewBeneficiary] = useState(false);
  const [sendingTxn, setSendingTxn] = useState(false);
  const [addingBen, setAddingBen] = useState(false);
  const [analyzingTxn, setAnalyzingTxn] = useState<string | null>(null);
  const [txnAnalysis, setTxnAnalysis] = useState<Record<string, { riskLevel: string; analysis: string }>>({});

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: "TXN001",
      type: "NEFT",
      amount: "₹50,000",
      beneficiary: "Raj Kumar",
      account: "HDFC0001234",
      date: "2026-07-16",
      status: "completed",
      time: "10:30 AM",
    },
    {
      id: "TXN002",
      type: "UPI",
      amount: "₹5,000",
      beneficiary: "Grocery Store",
      account: "grocery@upi",
      date: "2026-07-16",
      status: "completed",
      time: "02:15 PM",
    },
  ]);

  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryAccount[]>([
    {
      id: "BEN001",
      name: "Raj Kumar",
      account: "HDFC0001234",
      bank: "HDFC Bank",
      ifsc: "HDFC0001234",
      status: "active",
    },
  ]);

  const [formData, setFormData] = useState({
    amount: "",
    benName: "",
    benAccount: "",
    txnType: "NEFT" as const,
  });

  const [benFormData, setBenFormData] = useState({
    name: "",
    account: "",
    bank: "",
    ifsc: "",
  });

  // FIXED: Auth check in useEffect — runs AFTER render, never during render
  // This effect watches the `user` value and redirects if not authenticated
  useEffect(() => {
    // Mark that we've checked auth (prevent multiple checks)
    setIsAuthChecked(true);

    // If user is not authenticated, redirect to login
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]); // Re-run only when user or router changes

  // FIXED: Content loading effect — separate from auth
  useEffect(() => {
    // Only start loading timer if auth is checked and user exists
    if (!isAuthChecked || !user) {
      return;
    }

    const t = setTimeout(() => setLoaded(true), 1200);
    return () => clearTimeout(t);
  }, [isAuthChecked, user]); // Re-run when auth state changes

  // Show loading screen while auth is being checked
  if (!isAuthChecked) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] p-6 space-y-6">
        <Skeleton className="h-16 w-64" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  // If user is not authenticated after auth check, return null (navigation will happen in useEffect)
  if (!user) {
    return null;
  }

  // Show loading screen while content is loading
  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] p-6 space-y-6">
        <Skeleton className="h-16 w-64" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  const handleSendTransaction = async () => {
    if (!formData.amount || !formData.benName || !formData.benAccount) {
      toast.error("Please fill all transaction details");
      return;
    }

    setSendingTxn(true);
    await new Promise((r) => setTimeout(r, 1500));
    setSendingTxn(false);

    const newTxn: Transaction = {
      id: `TXN${Date.now()}`,
      type: formData.txnType,
      amount: `₹${formData.amount}`,
      beneficiary: formData.benName,
      account: formData.benAccount,
      date: new Date().toISOString().split("T")[0],
      status: "completed",
      time: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setTransactions((prev) => [newTxn, ...prev]);
    setFormData({ amount: "", benName: "", benAccount: "", txnType: "NEFT" });
    setShowNewTransaction(false);
    toast.success(`${formData.txnType} transaction of ${formData.amount} sent successfully`);
  };

  const handleAddBeneficiary = async () => {
    if (!benFormData.name || !benFormData.account || !benFormData.bank) {
      toast.error("Please fill all beneficiary details");
      return;
    }

    setAddingBen(true);
    await new Promise((r) => setTimeout(r, 1000));
    setAddingBen(false);

    const newBen: BeneficiaryAccount = {
      id: `BEN${Date.now()}`,
      name: benFormData.name,
      account: benFormData.account,
      bank: benFormData.bank,
      ifsc: benFormData.ifsc,
      status: "active",
    };

    setBeneficiaries((prev) => [newBen, ...prev]);
    setBenFormData({ name: "", account: "", bank: "", ifsc: "" });
    setShowNewBeneficiary(false);
    toast.success("Beneficiary added successfully");
  };

  const handleAnalyzeTransaction = async (txnId: string, amount: string, beneficiary: string, account: string, type: string) => {
    setAnalyzingTxn(txnId);

    // Simulate AI analysis
    await new Promise((r) => setTimeout(r, 2000));

    const mockAnalysis = {
      riskLevel: "LOW",
      analysis: `✓ **Transaction Analysis Result**

**Risk Assessment:** LOW RISK
**Fraud Score:** 2/100
**Confidence:** 98%

**Analysis:**
• Transaction amount is within normal baseline
• Beneficiary matches saved accounts
• Transfer type is routine
• Time of day is typical for this account
• No suspicious patterns detected

**Recommendation:** 
✅ Safe to proceed - no risk indicators`,
    };

    setTxnAnalysis((prev) => ({
      ...prev,
      [txnId]: mockAnalysis,
    }));
    setAnalyzingTxn(null);
    toast.success("Transaction analyzed successfully");
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/6 bg-[#0a0f1e]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Customer Banking Portal</h1>
            <p className="text-sm text-slate-400 mt-1">{user.role}</p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition-colors text-sm font-medium"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowNewTransaction(true)}
            className="glass-card p-6 flex items-center gap-4 hover:border-blue-500/40 transition-colors group"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center group-hover:bg-blue-500/30 transition-colors">
              <Send className="w-6 h-6 text-blue-400" />
            </div>
            <div className="text-left">
              <h3 className="text-white font-semibold">Send Money</h3>
              <p className="text-xs text-slate-400">Transfer to beneficiary</p>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowNewBeneficiary(true)}
            className="glass-card p-6 flex items-center gap-4 hover:border-purple-500/40 transition-colors group"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
              <Plus className="w-6 h-6 text-purple-400" />
            </div>
            <div className="text-left">
              <h3 className="text-white font-semibold">Add Beneficiary</h3>
              <p className="text-xs text-slate-400">Register new account</p>
            </div>
          </motion.button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transactions */}
          <div className="lg:col-span-2">
            <div className="glass-card p-6">
              <h2 className="text-lg font-bold text-white mb-6">Recent Transactions</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {transactions.length === 0 ? (
                  <p className="text-sm text-slate-400 py-8 text-center">No transactions yet</p>
                ) : (
                  transactions.map((txn) => (
                    <motion.div
                      key={txn.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-3 rounded-lg border border-white/6 hover:border-white/12 hover:bg-white/3 transition-colors group"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge className="text-[10px] bg-white/8 border-white/12 text-slate-300 font-mono">
                            {txn.type}
                          </Badge>
                          <span className="text-sm font-medium text-white">{txn.beneficiary}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 font-mono">{txn.account}</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {txn.date} at {txn.time}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-white font-mono">{txn.amount}</span>
                        {txn.status === "completed" && (
                          <CheckCircle className="w-5 h-5 text-green-400" />
                        )}
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleAnalyzeTransaction(txn.id, txn.amount, txn.beneficiary, txn.account, txn.type)}
                          disabled={analyzingTxn === txn.id}
                          className="p-1.5 rounded-lg hover:bg-blue-500/20 text-blue-400 transition-colors disabled:opacity-50"
                          title="Analyze with AI"
                        >
                          {analyzingTxn === txn.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Brain className="w-4 h-4" />
                          )}
                        </motion.button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* AI Analysis Results */}
              {Object.keys(txnAnalysis).length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 space-y-3"
                >
                  <h3 className="text-sm font-bold text-white">AI Analysis Results</h3>
                  {Object.entries(txnAnalysis).map(([txnId, analysis]) => (
                    <motion.div
                      key={txnId}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`p-4 rounded-lg border ${
                        analysis.riskLevel === "LOW"
                          ? "border-green-500/30 bg-green-500/5"
                          : analysis.riskLevel === "MEDIUM"
                          ? "border-yellow-500/30 bg-yellow-500/5"
                          : "border-red-500/30 bg-red-500/5"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        {analysis.riskLevel === "LOW" && <CheckCircle className="w-4 h-4 text-green-400" />}
                        {analysis.riskLevel === "MEDIUM" && <AlertCircle className="w-4 h-4 text-yellow-400" />}
                        {analysis.riskLevel === "HIGH" && <AlertCircle className="w-4 h-4 text-red-400" />}
                        <span className="text-sm font-bold text-white">Risk: {analysis.riskLevel}</span>
                      </div>
                      <p className="text-xs text-slate-300 whitespace-pre-wrap">{analysis.analysis}</p>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>

          {/* Beneficiaries */}
          <div>
            <div className="glass-card p-6 sticky top-24">
              <h2 className="text-lg font-bold text-white mb-4">Beneficiaries</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {beneficiaries.map((ben) => (
                  <motion.div
                    key={ben.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 rounded-lg border border-white/6 hover:bg-white/3 transition-colors cursor-pointer group"
                  >
                    <p className="text-sm font-medium text-white group-hover:text-blue-300 transition-colors">
                      {ben.name}
                    </p>
                    <p className="text-xs text-slate-500 font-mono mt-1 truncate">{ben.account}</p>
                    <p className="text-xs text-slate-600">{ben.bank}</p>
                    <Badge className="mt-2 text-[10px] bg-green-500/20 border-green-500/30 text-green-300">
                      {ben.status}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* New Transaction Modal */}
      <AnimatePresence>
        {showNewTransaction && (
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
              className="glass-card w-full max-w-md p-6 space-y-4"
            >
              <h3 className="text-xl font-bold text-white">Send Transaction</h3>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">Amount (₹)</label>
                  <input
                    type="text"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="Enter amount"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-blue-500/40 focus:bg-white/8 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">
                    Beneficiary Name
                  </label>
                  <input
                    type="text"
                    value={formData.benName}
                    onChange={(e) => setFormData({ ...formData, benName: e.target.value })}
                    placeholder="Name"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-blue-500/40 focus:bg-white/8 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">Account</label>
                  <input
                    type="text"
                    value={formData.benAccount}
                    onChange={(e) => setFormData({ ...formData, benAccount: e.target.value })}
                    placeholder="Account / UPI"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-blue-500/40 focus:bg-white/8 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">Type</label>
                  <select
                    value={formData.txnType}
                    onChange={(e) =>
                      setFormData({ ...formData, txnType: e.target.value as any })
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-blue-500/40 focus:bg-white/8 transition-colors"
                  >
                    <option value="NEFT">NEFT</option>
                    <option value="RTGS">RTGS</option>
                    <option value="UPI">UPI</option>
                    <option value="IMPS">IMPS</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => setShowNewTransaction(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition-colors font-medium"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSendTransaction}
                  disabled={sendingTxn}
                  className="flex-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {sendingTxn && <Loader2 className="w-4 h-4 animate-spin" />}
                  {sendingTxn ? "Sending..." : "Send"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Beneficiary Modal */}
      <AnimatePresence>
        {showNewBeneficiary && (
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
              className="glass-card w-full max-w-md p-6 space-y-4"
            >
              <h3 className="text-xl font-bold text-white">Add Beneficiary</h3>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">Name</label>
                  <input
                    type="text"
                    value={benFormData.name}
                    onChange={(e) => setBenFormData({ ...benFormData, name: e.target.value })}
                    placeholder="Beneficiary name"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-purple-500/40 focus:bg-white/8 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">Account</label>
                  <input
                    type="text"
                    value={benFormData.account}
                    onChange={(e) => setBenFormData({ ...benFormData, account: e.target.value })}
                    placeholder="Account number"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-purple-500/40 focus:bg-white/8 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">Bank</label>
                  <input
                    type="text"
                    value={benFormData.bank}
                    onChange={(e) => setBenFormData({ ...benFormData, bank: e.target.value })}
                    placeholder="Bank name"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-purple-500/40 focus:bg-white/8 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">IFSC</label>
                  <input
                    type="text"
                    value={benFormData.ifsc}
                    onChange={(e) => setBenFormData({ ...benFormData, ifsc: e.target.value })}
                    placeholder="IFSC code"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-slate-600 focus:border-purple-500/40 focus:bg-white/8 transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => setShowNewBeneficiary(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition-colors font-medium"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddBeneficiary}
                  disabled={addingBen}
                  className="flex-1 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {addingBen && <Loader2 className="w-4 h-4 animate-spin" />}
                  {addingBen ? "Adding..." : "Add"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
