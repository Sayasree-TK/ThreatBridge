# ThreatBridge AI - Hackathon Demo Architecture

## Executive Summary

ThreatBridge AI is a **hackathon demo** showcasing an AI-powered banking security intelligence platform. It uses **Google Gemini API** to analyze threat patterns from **static JSON datasets**, demonstrating real-time fraud detection and cybersecurity correlation without requiring database infrastructure.

## Core Principles

1. **Gemini-Only AI**: All AI operations use Google Gemini API (no multi-provider support)
2. **JSON-Based Data**: Static sample datasets in `/data` folder (no database required)
3. **Environment-Based Config**: All credentials loaded from .env
4. **Real-Time Analysis**: Dynamic risk scoring and threat correlation from JSON data
5. **Explainable AI**: Gemini provides clear explanations for SOC analysts
6. **Dark-First Theme**: Premium cybersecurity aesthetic with dark/light mode toggle

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes (no separate backend server)
- **AI**: Google Gemini 2.5 Pro API
- **Data Storage**: Static JSON files (`/data/*.json`)
- **Charts**: Recharts
- **Theme**: Custom dark/light mode with localStorage persistence
- **Auth**: Mock authentication (demo purposes)

## Data Architecture

### Sample Datasets (`/data/`)

```
/data
  ├── users.json           # 5 sample bank accounts
  ├── transactions.json    # 6 sample transactions (varying risk)
  ├── devices.json         # 9 devices (trusted/untrusted)
  ├── cyber_events.json    # 6 security events
  ├── alerts.json          # 5 alerts (low to critical)
  └── risk_scores.json     # 5 risk assessments
```

### Data Flow

```
Static JSON Files
        ↓
Data Loader (lib/data-loader.ts)
        ↓
Risk Scoring Service (lib/risk-scoring-service.ts)
        ↓
Threat Correlation Engine (lib/threat-correlation-engine.ts)
        ↓
Gemini AI Analysis (lib/gemini-service.ts)
        ↓
API Routes (app/api/*)
        ↓
Dashboard UI
```

## Core Services

### 1. Data Loader (`lib/data-loader.ts`)
- Loads JSON files from `/data` folder
- Provides query helpers (getUserById, getTransactionsByUserId, etc.)
- Aggregation functions (getHighRiskUsers, getCriticalAlerts, etc.)

### 2. Risk Scoring Service (`lib/risk-scoring-service.ts`)
- Dynamic risk calculation based on:
  - Recent transactions (last 24 hours)
  - Login patterns and failed attempts
  - New country/device detection
  - Transaction velocity and timing
  - Cyber event correlation
- Returns risk score (0-100), level (safe/medium/high/critical), and recommendations

### 3. Threat Correlation Engine (`lib/threat-correlation-engine.ts`)
- Correlates multiple threat indicators:
  - **Malware + Transactions**: Banking trojans with high-value withdrawals
  - **Foreign Access**: Login attempts + transactions from foreign countries
  - **Velocity Anomalies**: Multiple transactions from different devices
  - **Night Activity**: Unusual hours + new devices
- Generates correlation results with evidence and recommendations

### 4. Gemini AI Service (`lib/gemini-service.ts`)
- `analyzeAlert()`: AI-powered alert analysis with explanations
- `explainRiskScore()`: Human-readable risk score explanations
- `generateInvestigationReport()`: SOC investigation summaries
- `validateGeminiConnection()`: Health check endpoint
- Handles timeouts, retries, and graceful fallbacks

### 5. Risk Engine (`lib/risk-engine.ts`)
- 15 detection rules:
  - **Login**: failedLogins, newCountry, newDevice, impossibleTravel
  - **Transaction**: highTransaction, unusualHours, velocitySpike
  - **Device**: deviceMismatch, multipleDevices
  - **Behavior**: suspiciousBeneficiary, linkedAccounts, dormantActivity
  - **Cyber**: cyberAlert, malware, phishing
- Weighted scoring algorithm:
  - Login Risk: 25%
  - Transaction Risk: 30%
  - Device Risk: 20%
  - Behavior Risk: 15%
  - Cyber Alert Risk: 10%

## API Design

### Core Endpoints

```typescript
GET  /api/health/gemini          // Gemini connection status
GET  /api/users                  // List all users
GET  /api/users/[id]             // Get user details
GET  /api/users/[id]/risk        // Get user risk score
GET  /api/users/[id]/transactions // Get user transactions
GET  /api/alerts                 // List all alerts
GET  /api/alerts/[id]            // Get alert details
POST /api/alerts/[id]/analyze    // Gemini alert analysis
GET  /api/correlations           // Threat correlations
GET  /api/dashboard/stats        // Dashboard statistics
```

### Response Format

```typescript
{
  success: boolean;
  data?: any;
  error?: string;
  timestamp: string;
}
```

## Risk Scoring Algorithm

### Calculation

```typescript
totalScore = (loginRisk * 0.25) + 
             (transactionRisk * 0.30) + 
             (deviceRisk * 0.20) + 
             (behaviorRisk * 0.15) + 
             (cyberAlertRisk * 0.10)
```

### Risk Levels

```
0-30:   Safe (Green)
31-60:  Medium (Yellow)
61-80:  High (Orange)
81-100: Critical (Red)
```

### Automation Actions

- **Medium (31-60)**: Generate alert, notify SOC analyst
- **High (61-80)**: Flag account, require verification
- **Critical (81-100)**: Freeze account, escalate immediately

## Detection Rules

### High-Risk Patterns (Examples from JSON Data)

**Example 1: user_003 - Critical Risk (Score: 92)**
- New country login (Singapore)
- 7 failed login attempts
- ₹95,000 transaction at 2:45 AM
- New device (untrusted)
- Velocity spike (2 transactions in 25 minutes)

**Example 2: user_005 - Critical Risk (Score: 98)**
- Malware detected on device
- ₹85,000 ATM withdrawal at 11:50 PM
- New device (first time seen)
- Unauthorized access attempt
- Account status: Frozen

## Dashboard Modules

### Implemented
1. **Overview** - Executive summary with KPIs
2. **Threat Alerts** - Real-time alert monitoring
3. **Quantum Risk** - Risk score visualizations
4. **Fraud Patterns** - Transaction analysis
5. **AI Analysis** - Gemini-powered threat intelligence
6. **Automation** - Automated response rules
7. **AI Engine Status** - Gemini health dashboard (read-only)

### Planned (Future)
- Investigation Workspace
- Device Intelligence
- Timeline Reconstruction
- SOC Case Management

## AI Features

### Gemini Capabilities

1. **Alert Analysis**
   - Summarize complex security events
   - Explain why alert was triggered
   - Recommend specific SOC actions
   - Confidence scoring

2. **Risk Explanation**
   - Translate risk scores into plain language
   - Highlight primary concerns
   - Suggest investigation steps
   - Pattern detection insights

3. **Investigation Reports**
   - Generate professional SOC reports
   - Timeline reconstruction
   - Evidence correlation
   - Recommended next steps

### Example Gemini Analysis

```
Alert: Suspicious Foreign Transaction Detected

Summary: Multiple failed login attempts from Singapore 
followed by high-value transaction from new device.

Explanation: This pattern indicates possible account 
compromise. The attacker gained access after multiple 
attempts and immediately transferred funds.

Recommendation: Freeze account immediately. Contact 
customer to verify transaction. Initiate fraud 
investigation if customer denies authorization.

Confidence: 94%
```

## Theme System

### Dark Theme (Default)
- Background: `#000000`
- Surface: `#0A0A0A`
- Border: `#1A1A1A`
- Primary: `#2563EB`
- Success: `#22C55E`
- Danger: `#EF4444`

### Light Theme
- Background: `#FFFFFF`
- Surface: `#F8FAFC`
- Border: `#E2E8F0`
- Text: `#0F172A`

### Features
- Toggle in dashboard header
- Persistent localStorage
- Smooth CSS transitions
- Accessibility compliant

## Environment Variables

```bash
# Required
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-pro

# Optional
GEMINI_TIMEOUT_MS=30000
GEMINI_MAX_RETRIES=3
ENABLE_AUTOMATION=true
LOG_LEVEL=info
```

## Folder Structure

```
threatbridge/
├── app/
│   ├── api/
│   │   ├── health/gemini/route.ts
│   │   ├── users/route.ts
│   │   ├── alerts/route.ts
│   │   └── correlations/route.ts
│   ├── dashboard/
│   │   ├── overview/page.tsx
│   │   ├── alerts/page.tsx
│   │   ├── ai-engine-status/page.tsx
│   │   └── ...
│   └── globals.css
├── components/
│   ├── DashboardHeader.tsx
│   ├── TabNav.tsx
│   ├── ThemeToggle.tsx
│   └── ...
├── data/
│   ├── users.json
│   ├── transactions.json
│   ├── devices.json
│   ├── cyber_events.json
│   ├── alerts.json
│   └── risk_scores.json
├── lib/
│   ├── data-loader.ts
│   ├── risk-scoring-service.ts
│   ├── threat-correlation-engine.ts
│   ├── risk-engine.ts
│   ├── gemini-service.ts
│   └── gemini-ai.ts
├── providers/
│   ├── ThemeProvider.tsx
│   └── AuthProvider.tsx
├── types/
│   └── index.ts
└── .env.example
```

## Sample Data Schema

### User
```typescript
{
  id: string;
  accountNumber: string;
  name: string;
  balance: number;
  accountStatus: 'active' | 'flagged' | 'frozen';
  primaryDevices: string[];
  primaryLocations: string[];
}
```

### Transaction
```typescript
{
  id: string;
  userId: string;
  amount: number;
  location: { city, country, coordinates };
  timestamp: string;
  riskScore: number;
  flagged: boolean;
}
```

### CyberEvent
```typescript
{
  id: string;
  userId: string;
  eventType: 'malware_detection' | 'suspicious_login' | ...;
  severity: 'low' | 'medium' | 'high' | 'critical';
  resolved: boolean;
}
```

### Alert
```typescript
{
  id: string;
  userId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  riskScore: number;
  triggeredRules: string[];
  relatedTransactions: string[];
  relatedCyberEvents: string[];
  description: string;
  recommendation: string;
}
```

## Deployment

### Development
```bash
npm install
npm run dev
# Open http://localhost:3000
```

### Production Build
```bash
npm run build
npm start
```

### Requirements
- Node.js 18+
- Gemini API key
- No database setup required

## Security Considerations

### Demo Environment
- Mock authentication (no real user credentials)
- Sample data only (not production data)
- API key in environment variables
- No sensitive data in JSON files

### Production Considerations (Future)
- Implement real authentication (JWT, OAuth)
- Add database with encryption
- Rate limiting on API endpoints
- Input validation and sanitization
- HTTPS only
- API key rotation
- Audit logging

## Performance

- **Static JSON**: Fast loading (<10ms)
- **No Database**: No connection overhead
- **Client-Side Caching**: localStorage for theme/user prefs
- **Lazy Loading**: Code splitting for dashboard pages
- **Optimized Build**: ~102 KB shared JS bundle

## Limitations (Hackathon Demo)

1. **No Persistence**: Changes don't save (read-only JSON)
2. **Fixed Dataset**: 5 users, 6 transactions, 6 events
3. **No Real-Time Updates**: Static data simulation
4. **Mock Authentication**: No real security
5. **No Database**: Can't scale to production without DB

## Future Enhancements

1. Add MongoDB/PostgreSQL for persistence
2. Implement real-time WebSocket updates
3. Machine learning models (Isolation Forest, XGBoost)
4. Advanced timeline reconstruction
5. Multi-tenant support
6. Mobile app integration
7. SIEM integrations
8. Automated response playbooks

## License

Hackathon Demo - Bank of Maharashtra × FinSpark'26
