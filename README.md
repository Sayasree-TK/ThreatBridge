# 🛡️ ThreatBridge AI

<div align="center">

### AI-Driven Correlation of Cybersecurity Telemetry & Transactional Behaviour

Detect. Correlate. Explain. Respond.

Built for **FinSpark'26 × Bank of Maharashtra**

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript)
![Gemini](https://img.shields.io/badge/Google%20Gemini-AI-4285F4?logo=google)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?logo=tailwindcss)
![Status](https://img.shields.io/badge/Status-Hackathon%20Prototype-success)

</div>

---

## 🚨 The Problem

Modern banks generate millions of security events and financial transactions every day.

These systems are typically analyzed separately:

- Transaction Monitoring Systems focus on fraud.
- Security Information Systems focus on cyber threats.
- SOC analysts manually correlate both sources.

As transaction volumes grow, manual investigations become:

❌ Slow

❌ Expensive

❌ Error-prone

❌ Difficult to scale

As a result, sophisticated attacks often remain undetected until financial damage has already occurred.

---

## 💡 Our Solution

ThreatBridge AI bridges the gap between:

🔐 Cybersecurity Telemetry

and

💳 Financial Transaction Intelligence

By correlating login activity, device behaviour, transaction patterns, cybersecurity alerts, and user risk history, ThreatBridge identifies threats that traditional systems miss.

The platform continuously:

- Detects anomalies
- Calculates dynamic risk scores
- Correlates cyber and financial events
- Generates explainable AI insights
- Supports SOC investigations
- Automates response workflows

---

## 🎯 Key Capabilities

### 🔗 Threat Correlation Engine

Correlates:

- Login behaviour
- Device intelligence
- Transaction activity
- Cybersecurity events
- Historical account behaviour

to identify hidden attack patterns.

---

### 🤖 Explainable AI Intelligence

Powered by Google Gemini.

ThreatBridge doesn't just flag threats.

It explains:

- Why an account is risky
- Which rules were triggered
- Confidence levels
- Recommended actions

---

### 📊 Dynamic Risk Scoring

Every account receives a continuously updated risk score.

| Score | Risk Level |
|---------|------------|
| 0–30 | 🟢 Safe |
| 31–60 | 🟡 Medium |
| 61–80 | 🟠 High |
| 81–100 | 🔴 Critical |

---

### 🚨 Automated Response System

**Medium Risk**
- Generate alerts
- Increase monitoring

**High Risk**
- Flag account
- Require verification

**Critical Risk**
- Freeze account
- Escalate to SOC
- Require administrator approval

---

### ⚛️ Quantum Risk Monitoring

Monitor cryptographic assets vulnerable to:

**Harvest Now, Decrypt Later (HNDL)** attacks.

Assess:

- RSA deployments
- ECDSA assets
- TLS infrastructure
- Post-Quantum migration readiness

---

## 🏗️ Architecture

```text
Cybersecurity Events
          │
          ▼
 ┌──────────────────┐
 │  ThreatBridge AI │
 └──────────────────┘
          ▲
          │
Financial Transactions
          │
          ▼

Threat Correlation Engine
          │
          ▼
Risk Scoring Engine
          │
          ▼
Gemini Analysis Layer
          │
          ▼
Alert Generation
          │
          ▼
SOC Dashboard
```

---

## ✨ Features

### Executive Dashboard
Real-time security posture and banking risk overview.

### Threat Alerts
Monitor and investigate suspicious activity.

### Fraud Detection
Identify account takeover attempts and financial fraud.

### Threat Correlation
Discover relationships between cyber and financial events.

### AI Investigation Reports
Generate explainable security assessments.

### Quantum Risk Center
Assess readiness for post-quantum cryptography.

### SOC Investigation Workspace
Support analyst-driven investigations and escalation.

### Automation Center
Configure intelligent response workflows.

---

## 🛠 Technology Stack

### Frontend
- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Framer Motion
- Recharts

### AI Layer
- Google Gemini API

### Data Layer
- Static JSON datasets
- Local threat intelligence simulation

### Visualization
- Recharts
- Custom SVG Components

---

## 🚀 Quick Start

```bash
git clone <repository-url>

cd threatbridge

npm install

npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🔑 Optional Gemini Integration

Create:

```env
.env.local
```

```env
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-3.5-flash
```

Without Gemini:

✅ Dashboards work

✅ Risk scoring works

✅ Threat correlation works

✅ Alert management works

With Gemini:

✅ AI explanations

✅ Investigation summaries

✅ SOC recommendations

✅ Threat intelligence reports

---

## 👨‍💻 Team

### ThreatBridge AI

- Vishalkumaran V — Developer
- Viljon Kumar J — Presenter
- Karthikeyan A S — Research Analyst

---

## 🏆 FinSpark'26 Vision

ThreatBridge AI reimagines banking security by unifying cybersecurity intelligence and transaction monitoring into a single AI-driven threat intelligence platform.

By combining threat correlation, explainable AI, and risk-based automation, ThreatBridge enables financial institutions to detect threats earlier, investigate faster, and respond with confidence.

---

<div align="center">

### 🛡️ ThreatBridge AI

#### Connecting Cybersecurity Intelligence with Financial Trust

Built for FinSpark'26 🚀

</div>
