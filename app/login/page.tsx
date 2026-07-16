"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { User, Eye, EyeOff, Shield, Lock, Zap, Brain, Loader2 } from "lucide-react";
import { useAuth, demoCredentials } from "@/providers/AuthProvider";

const schema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    const ok = await login(data.username, data.password);
    setLoading(false);

    if (ok) {
      router.push("/dashboard/overview");
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      toast.error("Invalid credentials — access denied");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left decorative panel ── */}
      <div className="hidden lg:flex lg:w-[45%] relative flex-col justify-between p-10 overflow-hidden"
        style={{
          background: "radial-gradient(ellipse at 30% 40%, rgba(59,130,246,0.18) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(139,92,246,0.18) 0%, transparent 60%), #0d1224",
        }}
      >
        {/* Grid overlay on panel */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M 40 0 L 0 0 0 40' fill='none' stroke='%23ffffff' stroke-width='0.5'/%3E%3C/svg%3E\")",
          }}
          aria-hidden="true"
        />
        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="font-bold text-white text-lg leading-none">ThreatBridge AI</div>
              <div className="text-[11px] text-slate-500 leading-none mt-0.5">AI-Driven Cybersecurity &amp; Transaction Intelligence</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-bold">
            <span className="gradient-text">SOC Intelligence</span>
            <br />
            <span className="text-white">Platform</span>
          </h2>
          <div className="space-y-4">
            {[
              { Icon: Lock,  color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20",   text: "Real-time correlation of cybersecurity telemetry with banking transactions" },
              { Icon: Zap,   color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20", text: "HNDL quantum risk detection — Mosca inequality analysis for PQC readiness" },
              { Icon: Brain, color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20",  text: "SHAP-explainable AI alerts with full event timelines and SOC response actions" },
            ].map(({ Icon, color, bg, text }) => (
              <div key={text} className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${bg}`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-600">
          FinSpark&apos;26 · Bank of Maharashtra
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <Shield className="w-6 h-6 text-blue-400" />
            <span className="font-bold text-white text-lg">ThreatBridge AI</span>
          </div>

          <motion.div
            animate={shake ? { x: [0, -10, 10, -10, 10, 0] } : { x: 0 }}
            transition={{ duration: 0.4 }}
            className="glass-card p-8"
          >
            <div className="mb-7">
              <h1 className="text-xl font-bold text-white">SOC Analyst Sign In</h1>
              <p className="text-sm text-slate-500 mt-1">Authenticate to access the intelligence platform</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {/* Username */}
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5" htmlFor="username">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    {...register("username")}
                    id="username"
                    autoComplete="username"
                    placeholder="e.g. admin01"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-blue-500/60 focus:bg-white/8 transition-colors"
                  />
                </div>
                {errors.username && (
                  <p className="text-xs text-red-400 mt-1">{errors.username.message}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="text-xs font-medium text-slate-400 block mb-1.5" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    {...register("password")}
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-10 py-2.5 text-sm text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-blue-500/60 focus:bg-white/8 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>
                )}
              </div>

              {/* Remember Me + Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                  <input
                    {...register("rememberMe")}
                    type="checkbox"
                    className="w-3.5 h-3.5 rounded accent-blue-500"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => toast.info("Contact your SOC administrator")}
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-70 disabled:cursor-not-allowed mt-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Authenticating…" : "Sign In to SOC Platform"}
              </motion.button>
            </form>
          </motion.div>

          <p className="text-center text-xs text-slate-600 mt-6">
            <Link href="/" className="hover:text-slate-400 transition-colors">
              ← Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
