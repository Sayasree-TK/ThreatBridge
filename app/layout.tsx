import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { AuthProvider } from "@/providers/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "ThreatBridge AI — Cybersecurity & Transaction Intelligence",
  description:
    "AI-driven correlation of cybersecurity telemetry and banking transactions. HNDL-aware. Explainable by design. FinSpark'26 · Bank of Maharashtra.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="page-bg antialiased">
        {/* SVG grid overlay */}
        <div className="grid-overlay" aria-hidden="true" />

        <ThemeProvider>
          <AuthProvider>
            <div className="relative z-10 min-h-screen">
              {children}
            </div>
            <Toaster position="bottom-right" theme="dark" richColors closeButton />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
