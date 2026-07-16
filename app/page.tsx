"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useAnimationFrame } from "framer-motion";
import { ArrowRight, Shield, ArrowLeftRight, Zap, Brain, ChevronDown } from "lucide-react";

// ── Floating particle canvas ──────────────────────────────────────────────────

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    interface Particle {
      x: number; y: number; vx: number; vy: number;
      r: number; alpha: number;
    }
    const count = 80;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.4 + 0.1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99,140,255,${p.alpha})`;
        ctx.fill();
      });
      // Draw connections
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(99,140,255,${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none opacity-60"
      aria-hidden="true"
    />
  );
}

// ── Animated count-up ─────────────────────────────────────────────────────────

function CountUp({ target, decimals = 0, prefix = "", suffix = "" }: {
  target: number; decimals?: number; prefix?: string; suffix?: string;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let start: number | null = null;
    const duration = 1800;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(parseFloat((eased * target).toFixed(decimals)));
      if (progress < 1) requestAnimationFrame(step);
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [target, decimals]);

  const display =
    decimals === 0
      ? value.toLocaleString("en-IN")
      : value.toFixed(decimals);

  return <>{prefix}{display}{suffix}</>;
}

// ── Stagger container ─────────────────────────────────────────────────────────

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden">
      <ParticleCanvas />

      {/* Navbar */}
      <nav className="relative z-20 flex items-center justify-between px-8 py-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
            <Shield className="w-4 h-4 text-blue-400" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">ThreatBridge</span>
        </div>
        <Link
          href="/login"
          className="text-sm font-medium text-slate-300 hover:text-white border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 transition-colors"
        >
          Sign In
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-20">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center gap-6 max-w-3xl"
        >
          <motion.div variants={fadeUp}>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-blue-400 border border-blue-500/30 bg-blue-500/10 rounded-full px-4 py-1.5 mb-2">
              FinSpark&apos;26 · Bank of Maharashtra
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-5xl sm:text-6xl font-extrabold leading-tight"
          >
            <span className="gradient-text">AI-Driven Threat</span>
            <br />
            <span className="gradient-text">Intelligence</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-lg text-slate-400 max-w-xl leading-relaxed"
          >
            Real-time correlation of cybersecurity telemetry and banking
            transactions. HNDL-aware. Explainable by design.
          </motion.p>

          <motion.div variants={fadeUp} className="flex items-center gap-3 flex-wrap justify-center">
            <Link
              href="/login"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-xl transition-all hover:scale-105 active:scale-98 text-sm"
            >
              Enter SOC Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="flex items-center gap-2 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white font-medium px-6 py-3 rounded-xl transition-all text-sm"
            >
              View Architecture
              <ChevronDown className="w-4 h-4" />
            </a>
          </motion.div>
        </motion.div>

        {/* Stat cards */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 w-full max-w-3xl"
        >
          {[
            { label: "Transactions Monitored", target: 1284903, decimals: 0 },
            { label: "Correlation Accuracy",   target: 94.7, decimals: 1, suffix: "%" },
            { label: "Quantum Risk Index",     target: 68, decimals: 0, suffix: " / 100" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.12 }}
              className="glass-card px-6 py-5 text-center"
            >
              <div className="text-2xl font-bold text-white tabular-nums">
                <CountUp
                  target={stat.target}
                  decimals={stat.decimals}
                  suffix={stat.suffix}
                />
              </div>
              <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Feature cards */}
      <section id="features" className="relative z-10 px-6 pb-20">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto"
        >
          {[
            {
              Icon: ArrowLeftRight,
              color: "text-blue-400",
              bg: "bg-blue-500/10 border-blue-500/20",
              title: "Cross-Domain Correlation",
              desc: "Links security telemetry to banking transactions by user, IP, and time.",
            },
            {
              Icon: Zap,
              color: "text-purple-400",
              bg: "bg-purple-500/10 border-purple-500/20",
              title: "HNDL Quantum Detection",
              desc: "Detects harvest-now-decrypt-later patterns via encrypted traffic anomalies.",
            },
            {
              Icon: Brain,
              color: "text-green-400",
              bg: "bg-green-500/10 border-green-500/20",
              title: "Explainable AI Alerts",
              desc: "SHAP-based factor attribution on every alert — your SOC knows exactly why.",
            },
          ].map(({ Icon, color, bg, title, desc }) => (
            <motion.div
              key={title}
              variants={fadeUp}
              className="glass-card p-6 flex flex-col gap-3"
            >
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${bg}`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <h3 className="text-base font-semibold text-white">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 text-center py-6 text-xs text-slate-600 border-t border-white/5">
        FinSpark&apos;26 · Bank of Maharashtra
      </footer>
    </div>
  );
}
