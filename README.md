# ThreatBridge AI - Banking Security Intelligence Platform

**Hackathon Demo** | Bank of Maharashtra × FinSpark'26

## 🎯 Overview

ThreatBridge AI is an AI-powered cybersecurity and fraud detection platform for banking. It correlates transaction data, login patterns, device behavior, and cybersecurity events to detect threats in real-time.

**This is a hackathon demo using static JSON datasets - no database required!**

## ✨ Features

- 🔍 **Real-Time Threat Detection** - 15 detection rules analyzing transactions, logins, devices
- 🧠 **AI-Powered Analysis** - Google Gemini integration (optional)
- 📊 **Risk Scoring** - Dynamic calculation (0-100 scale with 4 severity levels)
- 🔗 **Threat Correlation** - Detect complex patterns (malware+transactions, foreign access, etc.)
- 🎨 **Dark/Light Theme** - Premium cybersecurity aesthetic with persistent toggle
- 📈 **Dashboard Analytics** - Executive overview, alerts, fraud patterns, quantum risk
- 🚨 **Alert Management** - Real-time alerts with SOC investigation workflows
- 🌐 **RESTful API** - 10+ endpoints for data access and analysis

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- No database setup required!

### Installation

```bash
# Clone or navigate to project
cd D:\Project\threatbridge

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
http://localhost:3000
```

### Login Credentials (Demo)

- **SOC Administrator**: admin@threatbridge.ai
- **SOC Analyst**: analyst@threatbridge.ai

## 📁 Project Structure

```
threatbridge/
├── data/                    # Static JSON datasets
│   ├── users.json          # 5 sample accounts
│   ├── transactions.json   # 6 transactions (varying risk)
│   ├── devices.json        # 9 devices
│   ├── cyber_events.json   # 6 security events
│   ├── alerts.json         # 5 alerts
│   └── risk_scores.json    # 5 risk assessments
├── app/
│   ├── api/                # API routes
│   └── dashboard/          # Dashboard pages
├── lib/
│   ├── data-loader.ts      # JSON file access
│   ├── risk-scoring-service.ts
│   ├── threat-correlation-engine.ts
│   ├── risk-engine.ts
│   └── gemini-service.ts   # AI integration (optional)
└── components/             # React components
```

## 🔑 Gemini AI Setup (Optional)

The platform works fully without Gemini AI. AI features are optional enhancements.

### If You Want AI Analysis:

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create `.env.local` file:
```bash
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.5-pro
```
3. Restart server

### Without Gemini API:
- ✅ All dashboards work
- ✅ Risk scoring works
- ✅ Threat correlation works
- ✅ Alerts work
- ❌ AI-powered explanations unavailable
- ❌ AI investigation reports unavailable

**Note:** Free tier has rate limits (50 requests/day for gemini-2.5-pro). Use `gemini-1.5-flash` for higher limits.

## 📊 Sample Data

### Users (5 accounts)
- **user_001**: Rajesh Kumar (Safe - Score: 18)
- **user_002**: Priya Sharma (Safe - Score: 8)
- **user_003**: Amit Patel (Critical - Score: 92) 🚨
- **user_004**: Sneha Reddy (Safe - Score: 5)
- **user_005**: Vikram Singh (Critical - Score: 98) 🚨

### Critical Alerts

**Alert 1: user_003 - Foreign Transaction**
- 7 failed logins from Singapore
- ₹95,000 transaction at 2:45 AM
- New untrusted device
- Risk Score: 92/100

**Alert 2: user_005 - Malware + ATM Withdrawal**
- Banking Trojan detected
- ₹85,000 ATM withdrawal at 11:50 PM
- New device, unauthorized access
- Risk Score: 98/100
- Status: Account Frozen

## 🧪 API Testing

Test all endpoints:
```bash
node test-api.js
```

Expected results: **13/14 tests pass (92.9%)**
- Only Gemini health check fails without API key (expected)

### Key Endpoints

```bash
# Users & Risk
GET /api/users                    # List all users
GET /api/users/user_003           # User details
GET /api/users/user_003/risk      # Dynamic risk score

# Alerts
GET /api/alerts                   # All alerts
GET /api/alerts?severity=critical # Critical only
GET /api/alerts/alert_001         # Alert details
POST /api/alerts/alert_001/analyze # AI analysis (requires API key)

# Transactions
GET /api/transactions             # All transactions
GET /api/transactions?flagged=true # Flagged only

# Analytics
GET /api/dashboard/stats          # Dashboard overview
GET /api/correlations             # Threat correlations
GET /api/cyber-events             # Security events
```

## 🎨 Dashboard Pages

1. **Overview** - Executive summary, KPIs, high-risk accounts
2. **Threat Alerts** - Real-time alert monitoring with investigation drawer
3. **Quantum Risk** - Risk score gauges and distribution
4. **Fraud Patterns** - Transaction analysis and fraud detection
5. **AI Analysis** - Threat intelligence and AI insights
6. **Automation** - Automated response rules
7. **AI Engine Status** - Gemini connection health (read-only)

## 🔒 Risk Scoring System

### Algorithm
```
Total Risk = (Login × 25%) + (Transaction × 30%) + 
             (Device × 20%) + (Behavior × 15%) + (Cyber × 10%)
```

### Levels
- **0-30**: Safe (Green) → Monitor
- **31-60**: Medium (Yellow) → Alert + Monitor
- **61-80**: High (Orange) → Flag + Verification Required
- **81-100**: Critical (Red) → Freeze + Escalate

### Detection Rules (15 total)
- Failed logins (>5 attempts)
- New country login
- New device login
- Impossible travel (>1000km in <30min)
- High transaction (>₹70,000)
- Unusual hours (midnight-6am)
- Velocity spike (>5 txns in 5min)
- Device fingerprint mismatch
- Multiple concurrent devices
- Suspicious beneficiary
- Linked accounts
- Dormant activity
- Malware detection
- Phishing attempts
- Cybersecurity alert correlation

## 🔗 Threat Correlation Patterns

1. **Malware + Transactions** - Trojan followed by high-value transfers
2. **Foreign Access** - Login attempts + transactions from foreign countries
3. **Velocity Anomalies** - Multiple transactions from different devices
4. **Night Activity** - Unusual hours + new devices

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Charts**: Recharts
- **Animation**: Framer Motion
- **AI**: Google Gemini API (optional)
- **Data**: Static JSON files (no database)

## 📦 Build for Production

```bash
npm run build
npm start
```

**Build output:**
- 21 routes compiled
- 15 pages
- 10 API endpoints
- 102 KB shared JS bundle

## 🚨 Important Notes

### This is a Hackathon Demo
- ✅ Realistic sample data included
- ✅ Production-quality UI/UX
- ✅ Full risk scoring engine
- ✅ Threat correlation system
- ❌ No data persistence (changes don't save)
- ❌ Mock authentication (demo purposes)
- ❌ Limited to 5 sample accounts

### For Production Use
You would need to:
1. Add real database (MongoDB/PostgreSQL)
2. Implement proper authentication (NextAuth, JWT)
3. Add WebSocket for real-time updates
4. Scale JSON data to database tables
5. Add audit logging
6. Implement rate limiting
7. Add HTTPS/SSL
8. Create backup systems

## 🎓 Learning Resources

- **Architecture**: See `ARCHITECTURE.md`
- **API Documentation**: Test with `test-api.js`
- **Data Models**: Check `types/index.ts`
- **Risk Engine**: Review `lib/risk-engine.ts`

## 🤝 Team

Bank of Maharashtra × FinSpark'26 Hackathon

## 📄 License

Hackathon Demo - Educational Purposes

---

## 🐛 Troubleshooting

### Gemini API Error (429 Too Many Requests)
**Problem**: Quota exceeded for gemini-2.5-pro  
**Solution**: 
1. Switch to `gemini-1.5-flash` (higher free tier limits)
2. Wait for quota reset (resets daily)
3. Use without AI features (everything else works)

### API Not Working
```bash
# Restart development server
npm run dev

# Test endpoints
node test-api.js
```

### Build Errors
```bash
# Clean install
rm -rf node_modules .next
npm install
npm run build
```

---

**🚀 ThreatBridge AI - Securing Banking with Intelligence**
