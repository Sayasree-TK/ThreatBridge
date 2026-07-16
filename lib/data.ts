import type {
  Alert,
  CorrelationRow,
  QuantumAsset,
  HndlEvent,
  FraudCluster,
  ClusterDetail,
  FraudPattern,
  GeoCorridor,
} from "./types";

// ─── Alerts ──────────────────────────────────────────────────────────────────

export const alerts: Alert[] = [
  {
    id: "TH-2847",
    severity: "CRITICAL",
    timestamp: "14:32:18",
    title: "Geo-anomaly + high-value NEFT transfer",
    chain: ["Login from Karachi, PK", "Correlation Engine v4.2", "NEFT ₹8,40,000 flagged"],
    userId: "USR-00847",
    threatScore: 0.94,
    fundsAtRisk: "₹8,40,000",
    relatedAccount: "SBIN00012344",
    isNew: true,
    shap: [
      { label: "Geo-distance jump 1,240 km", percentage: 42, description: "Login from Karachi, PK — 1,240 km from last session in Pune 18 min prior. Exceeds 99th percentile of this user's historical pattern." },
      { label: "Failed logins ×3", percentage: 31, description: "Three consecutive failed authentication attempts immediately before the successful login, indicating potential credential brute-force." },
      { label: "Velocity 8× baseline", percentage: 18, description: "Transaction velocity 8 times above the user's 90-day baseline. Consistent with account takeover post-compromise." },
      { label: "New device fingerprint", percentage: 9, description: "Device (iPhone 15, iOS 18.2) not previously associated with this account. First appearance at time of suspicious login." },
    ],
    timeline: [
      { time: "14:18:22", description: "IP 103.42.81.XX flagged in Kaspersky Threat Intelligence feed", source: "OSINT" },
      { time: "14:24:44", description: "Auth attempt detected from Karachi — 1,240 km from last session in Pune", source: "IAM" },
      { time: "14:25:01", description: "Failed login attempt 1 of 3 — incorrect password", source: "AUTH" },
      { time: "14:25:09", description: "Failed login attempt 2 of 3 — incorrect password", source: "AUTH" },
      { time: "14:25:17", description: "Login succeeded on new device (iPhone 15, iOS 18.2)", source: "AUTH" },
      { time: "14:29:33", description: "Beneficiary HDFC0001422 added — first occurrence on record", source: "CBS" },
      { time: "14:32:00", description: "OTP dispatched for NEFT authorization to registered mobile", source: "OTP" },
      { time: "14:32:18", description: "NEFT ₹8,40,000 initiated → HDFC0001422, Andheri, Mumbai", source: "PAYMENT" },
      { time: "14:32:18", description: "CORRELATION ENGINE v4.2 FLAGGED — Score: 0.94 — Transaction held pending review", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
  {
    id: "TH-2846",
    severity: "CRITICAL",
    timestamp: "14:21:02",
    title: "SIM-swap signal + UPI transfer",
    chain: ["Telco SIM-swap webhook", "Correlation Engine v4.2", "UPI ₹95,000 held"],
    userId: "USR-05567",
    threatScore: 0.91,
    fundsAtRisk: "₹95,000",
    relatedAccount: "HDFC0005567",
    isNew: true,
    shap: [
      { label: "SIM-swap < 10 min prior", percentage: 51, description: "Telco webhook confirmed SIM replacement 8 minutes before UPI initiation — classic SIM-swap attack vector targeting OTP interception." },
      { label: "Device mismatch", percentage: 24, description: "Transaction originated from a device ID not matching any of the user's 3 registered devices. Consistent with fraudster using cloned SIM." },
      { label: "Beneficiary added today", percentage: 17, description: "Destination UPI handle registered as beneficiary only 4 hours prior to transfer attempt — high-risk new beneficiary." },
      { label: "Time deviation", percentage: 8, description: "Transaction at 14:21 IST deviates significantly from user's typical transaction window (09:00–11:30 IST)." },
    ],
    timeline: [
      { time: "14:09:14", description: "SIM-swap request filed at telecom provider for MSISDN linked to USR-05567", source: "TELCO" },
      { time: "14:12:55", description: "SIM swap completed — new ICCID activated, old SIM deregistered", source: "TELCO" },
      { time: "14:13:22", description: "Webhook received: SIM-swap event forwarded to fraud monitoring pipeline", source: "WEBHOOK" },
      { time: "14:15:40", description: "New UPI beneficiary ICIC0002341@upi added from unregistered device", source: "CBS" },
      { time: "14:18:11", description: "OTP requested for beneficiary confirmation — delivered to new SIM", source: "OTP" },
      { time: "14:19:50", description: "Beneficiary confirmed successfully using intercepted OTP", source: "CBS" },
      { time: "14:21:00", description: "UPI transfer ₹95,000 initiated to ICIC0002341@upi from unregistered device", source: "PAYMENT" },
      { time: "14:21:02", description: "CORRELATION ENGINE v4.2 FLAGGED — Score: 0.91 — UPI held, SIM-swap correlation confirmed", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
  {
    id: "TH-2845",
    severity: "CRITICAL",
    timestamp: "14:18:44",
    title: "Credential stuffing + RTGS ₹22L blocked",
    chain: ["800 login attempts", "Correlation Engine v4.2", "RTGS ₹22,00,000 blocked"],
    userId: "USR-07791",
    threatScore: 0.96,
    fundsAtRisk: "₹22,00,000",
    relatedAccount: "AXIS0007791",
    shap: [
      { label: "Login storm 800 attempts", percentage: 48, description: "800 authentication attempts across 3 accounts in 4 minutes from rotating IPs — automated credential stuffing confirmed by timing signature." },
      { label: "3 accounts compromised", percentage: 29, description: "Three accounts breached in same session from the same botnet. Coordinated attack pattern consistent with leaked credential list." },
      { label: "Beneficiary same session", percentage: 14, description: "High-value RTGS beneficiary added and transaction initiated within same authenticated session — no cooling period observed." },
      { label: "Threat feed IP match", percentage: 9, description: "Source IP 185.220.101.47 present in 4 active threat intelligence feeds (Recorded Future, VirusTotal, AbuseIPDB, Spamhaus)." },
    ],
    timeline: [
      { time: "14:08:12", description: "Bot cluster detected: 800 login attempts across multiple accounts from rotating IPs", source: "WAF" },
      { time: "14:09:44", description: "IP 185.220.101.47 matched in 4 threat intelligence feeds", source: "OSINT" },
      { time: "14:11:30", description: "USR-07791 account breached — credentials confirmed from dark web breach database", source: "AUTH" },
      { time: "14:13:05", description: "RTGS beneficiary added: National Payments Corp account, Bengaluru", source: "CBS" },
      { time: "14:15:22", description: "Transaction authorization OTP requested and validated", source: "OTP" },
      { time: "14:18:00", description: "RTGS ₹22,00,000 initiated — large wire transfer attempt", source: "PAYMENT" },
      { time: "14:18:44", description: "CORRELATION ENGINE v4.2 FLAGGED — Score: 0.96 — RTGS blocked, accounts suspended", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
  {
    id: "TH-2844",
    severity: "HIGH",
    timestamp: "14:17:32",
    title: "Unusual login time (3:04 AM) + IMPS transfer",
    chain: ["Auth at 03:04 IST", "Correlation Engine v4.2", "IMPS ₹1,80,000 held"],
    userId: "USR-01129",
    threatScore: 0.64,
    fundsAtRisk: "₹1,80,000",
    relatedAccount: "ICIC0001129",
    shap: [
      { label: "Hour z-score 3.4σ", percentage: 38, description: "Login at 03:04 IST is 3.4 standard deviations from this user's historical login distribution — less than 0.1% probability of legitimate access." },
      { label: "Geo: Pune → London", percentage: 27, description: "Session geo-tagged to London, UK. User's previous 180 days of sessions exclusively from Pune, Maharashtra." },
      { label: "Amount 4× baseline", percentage: 22, description: "₹1,80,000 IMPS transfer is 4.1× this user's average transaction amount of ₹43,800. Significant outlier in personal transaction history." },
      { label: "Account inactive 14 days", percentage: 13, description: "No login or transaction activity recorded in 14 days prior to this event. Sudden high-value activity after dormancy is a strong fraud signal." },
    ],
    timeline: [
      { time: "03:01:44", description: "VPN session initiated from London, UK using ProtonVPN exit node", source: "NETWORK" },
      { time: "03:04:11", description: "Successful login for USR-01129 — unusual hour, geo-flagged", source: "AUTH" },
      { time: "03:06:30", description: "Account balance inquiry performed — first activity in 14 days", source: "CBS" },
      { time: "03:09:12", description: "New IMPS beneficiary added: ICICI Bank, Mumbai", source: "CBS" },
      { time: "03:12:44", description: "IMPS ₹1,80,000 authorization OTP requested", source: "OTP" },
      { time: "03:14:00", description: "OTP validated, IMPS initiated to new beneficiary", source: "PAYMENT" },
      { time: "14:17:32", description: "CORRELATION ENGINE v4.2 FLAGGED — Score: 0.64 — IMPS held for manual review", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
  {
    id: "TH-2843",
    severity: "HIGH",
    timestamp: "14:13:09",
    title: "New device + 6 rapid UPI transactions",
    chain: ["New device enrolled", "Correlation Engine v4.2", "6× UPI flagged"],
    userId: "USR-09921",
    threatScore: 0.76,
    fundsAtRisk: "₹1,20,000",
    relatedAccount: "YESB0009921",
    shap: [
      { label: "First-time device", percentage: 36, description: "Device fingerprint matches no previously registered device. New device enrollment immediately followed by high-value transactions is anomalous." },
      { label: "Velocity: 6 in 90 seconds", percentage: 33, description: "Six UPI transactions executed in 90 seconds — exceeds the 99th percentile velocity for this account's transaction history." },
      { label: "Round-amount pattern", percentage: 19, description: "All 6 transactions are round amounts (₹10,000–₹25,000). Round-amount structuring is a known money laundering indicator." },
      { label: "Beneficiary added 1h ago", percentage: 12, description: "Primary beneficiary was added exactly 63 minutes before the transaction burst, suggesting pre-planned fraud execution." },
    ],
    timeline: [
      { time: "13:08:22", description: "New Android device (Samsung Galaxy S24) enrolled on USR-09921 account", source: "AUTH" },
      { time: "13:09:55", description: "New UPI beneficiary added — first time account registered in system", source: "CBS" },
      { time: "14:10:11", description: "UPI #1 ₹25,000 dispatched to new beneficiary", source: "PAYMENT" },
      { time: "14:10:44", description: "UPI #2 ₹20,000 dispatched within 33 seconds of first", source: "PAYMENT" },
      { time: "14:11:09", description: "UPI #3 ₹20,000 dispatched — velocity alert triggered internally", source: "PAYMENT" },
      { time: "14:11:33", description: "UPI #4–6 ₹55,000 total dispatched in rapid succession", source: "PAYMENT" },
      { time: "14:13:09", description: "CORRELATION ENGINE v4.2 FLAGGED — Score: 0.76 — All 6 transactions held", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
  {
    id: "TH-2842",
    severity: "HIGH",
    timestamp: "14:09:47",
    title: "VPN detected + new beneficiary + NEFT",
    chain: ["Tor/VPN exit node", "Correlation Engine v4.2", "NEFT ₹3,20,000 held"],
    userId: "USR-04418",
    threatScore: 0.73,
    fundsAtRisk: "₹3,20,000",
    relatedAccount: "KOTAK0004418",
    shap: [
      { label: "VPN/Tor exit node", percentage: 34, description: "Session routed through confirmed Tor exit node 185.220.101.34 — IP present in Tor Project's published exit list. Identity obfuscation in progress." },
      { label: "New beneficiary today", percentage: 36, description: "NEFT beneficiary HDFC bank account added just 2 hours before transfer. New beneficiary within 24h of high-value transfer is a top fraud indicator." },
      { label: "Amount above threshold", percentage: 18, description: "₹3,20,000 is 7.3× user's average NEFT amount. Crossed the ₹2,50,000 enhanced monitoring threshold." },
      { label: "Account age < 30 days", percentage: 12, description: "Destination account opened 22 days ago — recently created accounts receiving large inward transfers are flagged for money muling." },
    ],
    timeline: [
      { time: "13:44:18", description: "Tor Browser traffic detected from USR-04418 session — exit node confirmed", source: "NETWORK" },
      { time: "13:48:02", description: "Login from Tor exit node 185.220.101.34 — anonymized session", source: "AUTH" },
      { time: "13:52:19", description: "New NEFT beneficiary added: HDFC Bank, account age 22 days", source: "CBS" },
      { time: "14:01:44", description: "Beneficiary validation OTP sent — Tor session still active", source: "OTP" },
      { time: "14:04:11", description: "NEFT ₹3,20,000 authorization OTP requested", source: "OTP" },
      { time: "14:07:30", description: "NEFT transaction submitted — transfer to young account flagged", source: "PAYMENT" },
      { time: "14:09:47", description: "CORRELATION ENGINE v4.2 FLAGGED — Score: 0.73 — NEFT held, Tor session logged", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
  {
    id: "TH-2841",
    severity: "HIGH",
    timestamp: "13:48:11",
    title: "Port scan from same IP 2 hrs before transfer",
    chain: ["Nmap signature match", "Correlation Engine v4.2", "RTGS ₹14,00,000 held"],
    userId: "USR-07732",
    threatScore: 0.69,
    fundsAtRisk: "₹14,00,000",
    relatedAccount: "INDB0007732",
    shap: [
      { label: "Port scan > 124 ports", percentage: 41, description: "Nmap-signature scan of 124 ports detected from IP 45.132.19.88. Reconnaissance activity targeting banking infrastructure perimeter." },
      { label: "Same IP as transaction", percentage: 31, description: "RTGS transaction originated from the same IP that performed the port scan 2 hours earlier — strong correlation between recon and exploit phases." },
      { label: "Recon window 2 hours", percentage: 17, description: "2-hour gap between port scan and financial transaction matches the 'recon-then-exploit' attack pattern documented in MITRE ATT&CK TA0043." },
      { label: "First-ever RTGS", percentage: 11, description: "This account has never previously initiated an RTGS transaction. First high-value wire transfer is a significant anomaly signal." },
    ],
    timeline: [
      { time: "11:41:02", description: "Nmap port scan initiated from 45.132.19.88 — 124 ports probed on banking infrastructure", source: "IDS" },
      { time: "11:42:18", description: "Port scan signature matched to known threat actor TTP in MITRE ATT&CK framework", source: "SIEM" },
      { time: "13:22:44", description: "Login from IP 45.132.19.88 — same source as port scan 100 min prior", source: "AUTH" },
      { time: "13:35:11", description: "New RTGS beneficiary added — first RTGS transaction setup on this account", source: "CBS" },
      { time: "13:41:30", description: "RTGS ₹14,00,000 authorization initiated", source: "PAYMENT" },
      { time: "13:46:00", description: "OTP validated — RTGS submitted to RBI RTGS network", source: "OTP" },
      { time: "13:48:11", description: "CORRELATION ENGINE v4.2 FLAGGED — Score: 0.69 — RTGS recalled, IP blocked", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
  {
    id: "TH-2839",
    severity: "MEDIUM",
    timestamp: "13:22:05",
    title: "Account enumeration + balance inquiry spike",
    chain: ["340 balance checks / 8 min", "Correlation Engine v4.2", "Pattern alert filed"],
    userId: "USR-08843",
    threatScore: 0.58,
    fundsAtRisk: "N/A",
    relatedAccount: "BKID0008843",
    shap: [
      { label: "Enumeration 340/8 min", percentage: 52, description: "340 balance inquiry API calls in 8 minutes from a single session — automated scraping pattern indicative of account enumeration to identify high-balance targets." },
      { label: "Automated timing signature", percentage: 28, description: "Inter-request delay consistent at 1.4 seconds — matches known scraping bot interval rather than human interaction pattern." },
      { label: "API probing pattern", percentage: 20, description: "Requests target sequential account ID ranges, suggesting systematic enumeration rather than organic user behavior. Pattern matches OWASP API4 — Broken Object Level Authorization." },
    ],
    timeline: [
      { time: "13:12:04", description: "Authenticated session for USR-08843 established from Chrome browser", source: "AUTH" },
      { time: "13:13:10", description: "Balance inquiry API calls begin — normal cadence initially", source: "API-GW" },
      { time: "13:14:01", description: "Inquiry rate escalates to 42 requests/minute — rate limiter threshold approached", source: "API-GW" },
      { time: "13:15:44", description: "Sequential account ID pattern detected — IDs incremented systematically", source: "SIEM" },
      { time: "13:18:22", description: "340 total balance inquiries logged across 8-minute window", source: "API-GW" },
      { time: "13:20:11", description: "Session flagged by API anomaly detection module", source: "WAF" },
      { time: "13:22:05", description: "CORRELATION ENGINE v4.2 FLAGGED — Score: 0.58 — Pattern alert filed, session terminated", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
  {
    id: "TH-2838",
    severity: "MEDIUM",
    timestamp: "13:15:33",
    title: "Multiple wrong MPIN + small UPI test probe",
    chain: ["6 wrong MPINs", "Correlation Engine v4.2", "UPI ₹500 probe flagged"],
    userId: "USR-03312",
    threatScore: 0.52,
    fundsAtRisk: "₹500",
    relatedAccount: "UTIB0003312",
    shap: [
      { label: "Wrong MPIN ×6", percentage: 44, description: "Six consecutive incorrect MPIN entries across 3 devices — credential stuffing against mobile banking MPIN, suggesting attacker has partial credentials." },
      { label: "Low-value probe ₹500", percentage: 31, description: "₹500 UPI transaction immediately after successful authentication. Low-value probe transactions are used to verify account access before larger theft." },
      { label: "Time mismatch", percentage: 25, description: "Activity at 13:15 IST during user's documented work hours when no prior mobile banking sessions have been recorded." },
    ],
    timeline: [
      { time: "13:08:11", description: "MPIN attempt 1 of 6 — incorrect — from device ID not on record", source: "AUTH" },
      { time: "13:09:22", description: "MPIN attempts 2–4 from two additional device fingerprints", source: "AUTH" },
      { time: "13:11:44", description: "MPIN attempts 5–6 — account temporarily locked after 6th failure", source: "AUTH" },
      { time: "13:12:30", description: "Account unlocked via OTP-based self-service reset", source: "CBS" },
      { time: "13:13:50", description: "Successful MPIN login from unrecognized device", source: "AUTH" },
      { time: "13:15:10", description: "UPI ₹500 transfer initiated to new beneficiary — probe transaction pattern", source: "PAYMENT" },
      { time: "13:15:33", description: "CORRELATION ENGINE v4.2 FLAGGED — Score: 0.52 — UPI probe held, account under watch", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
  {
    id: "TH-2835",
    severity: "RESOLVED",
    timestamp: "12:58:14",
    title: "Dark web credential exposure — remediated",
    chain: ["Dark web scan hit", "Correlation Engine v4.2", "Credential invalidated"],
    userId: "USR-06634",
    threatScore: 0.88,
    fundsAtRisk: "₹0 (remediated)",
    relatedAccount: "SCBL0006634",
    shap: [
      { label: "Breach database hit", percentage: 61, description: "Account credentials found in 3 dark web breach databases — most recent upload timestamp 6 hours prior to detection. Immediate invalidation warranted." },
      { label: "Password age > 180 days", percentage: 24, description: "Account password not changed in 212 days — exceeded maximum password age policy of 180 days. Extended exposure window increases breach risk." },
      { label: "No MFA enrolled", percentage: 15, description: "Account had no multi-factor authentication configured. Absence of MFA makes breached credentials immediately exploitable without additional barriers." },
    ],
    timeline: [
      { time: "06:44:11", description: "Dark web monitoring service detects USR-06634 credentials in breach database dump", source: "OSINT" },
      { time: "07:02:30", description: "Credential hash confirmed — SHA-1 password hash cracked, plaintext recovered", source: "OSINT" },
      { time: "09:15:44", description: "Alert routed to SOC analyst queue for credential exposure", source: "SIEM" },
      { time: "11:22:18", description: "SOC analyst confirmed breach — forced password reset initiated", source: "SOC" },
      { time: "11:45:02", description: "Password reset completed by account holder via authenticated channel", source: "CBS" },
      { time: "12:10:33", description: "MFA enrollment completed — TOTP authenticator registered", source: "AUTH" },
      { time: "12:58:14", description: "INCIDENT RESOLVED — Credentials invalidated, MFA active, account secured", source: "THREATBRIDGE", isHighlight: true },
    ],
  },
];

// ─── Correlation Table Rows ───────────────────────────────────────────────────

export const initialCorrelationRows: CorrelationRow[] = [
  { time: "14:32:18", userId: "USR-00847", securityEvent: "Geo-anomaly: login from Karachi, PK", transaction: "NEFT ₹8,40,000 → HDFC0001422", score: 0.94, status: "CRITICAL" },
  { time: "14:28:44", userId: "USR-02341", securityEvent: "4 failed logins in 90s", transaction: "UPI ₹52,000 to ICIC0002341", score: 0.81, status: "HIGH" },
  { time: "14:25:11", userId: "USR-09921", securityEvent: "New device fingerprint detected", transaction: "IMPS ₹1,20,000", score: 0.76, status: "HIGH" },
  { time: "14:22:33", userId: "USR-04418", securityEvent: "VPN/Tor exit node detected", transaction: "NEFT ₹3,20,000", score: 0.73, status: "HIGH" },
  { time: "14:19:07", userId: "USR-07732", securityEvent: "Port scan 124 ports from same IP", transaction: "RTGS ₹14,00,000", score: 0.69, status: "HIGH" },
  { time: "14:16:52", userId: "USR-01129", securityEvent: "3:04 AM login — time anomaly", transaction: "IMPS ₹1,80,000", score: 0.64, status: "MEDIUM" },
  { time: "14:13:41", userId: "USR-08843", securityEvent: "Account enumeration 340 calls/8 min", transaction: "Pattern alert", score: 0.58, status: "MEDIUM" },
  { time: "14:10:18", userId: "USR-05567", securityEvent: "SIM-swap webhook received", transaction: "UPI ₹95,000", score: 0.91, status: "CRITICAL" },
  { time: "14:07:33", userId: "USR-03312", securityEvent: "Wrong MPIN ×6 attempts", transaction: "UPI ₹500 probe", score: 0.52, status: "MEDIUM" },
  { time: "14:04:21", userId: "USR-06634", securityEvent: "Dark web credential exposure", transaction: "Account hold", score: 0.88, status: "HIGH" },
  { time: "14:01:09", userId: "USR-02287", securityEvent: "6 rapid UPI transactions in 90s", transaction: "UPI ×6 flagged", score: 0.79, status: "HIGH" },
  { time: "13:58:44", userId: "USR-07791", securityEvent: "Credential stuffing 800 attempts", transaction: "RTGS ₹22,00,000", score: 0.96, status: "CRITICAL" },
];

const securityEventPool = [
  "Anomalous API call pattern detected",
  "Geo-velocity breach — 800 km in 12 min",
  "Failed OTP 4 consecutive times",
  "Session hijack attempt via cookie theft",
  "Brute-force MPIN from overseas IP",
  "New beneficiary + same-session transfer",
  "Suspicious User-Agent string detected",
  "Login from Tor exit node",
  "IP flagged in VirusTotal threat feed",
  "Dormant account sudden activity spike",
];
const transactionPool = [
  "NEFT ₹4,50,000 → HDFC0009911",
  "UPI ₹78,000 to PAYTM@upi",
  "IMPS ₹2,30,000 to new beneficiary",
  "RTGS ₹18,00,000 pending review",
  "UPI ₹15,000 × 4 rapid transfers",
  "NEFT ₹6,60,000 → KKBK0002211",
];
const userPool = ["USR-11234", "USR-22109", "USR-33847", "USR-44512", "USR-55091", "USR-66342", "USR-77801"];

export function generateCorrelationRow(): CorrelationRow {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const score = parseFloat((Math.random() * 0.5 + 0.48).toFixed(2));
  const status: CorrelationRow["status"] = score >= 0.9 ? "CRITICAL" : score >= 0.7 ? "HIGH" : "MEDIUM";
  return {
    time: `${hh}:${mm}:${ss}`,
    userId: userPool[Math.floor(Math.random() * userPool.length)],
    securityEvent: securityEventPool[Math.floor(Math.random() * securityEventPool.length)],
    transaction: transactionPool[Math.floor(Math.random() * transactionPool.length)],
    score,
    status,
  };
}

// ─── Quantum Assets ───────────────────────────────────────────────────────────

export const quantumAssets: QuantumAsset[] = [
  { asset: "Core banking API", encryption: "RSA-2048", algorithmType: "Asymmetric", qDayRisk: "Critical", priority: "P1", recommendedAction: "Migrate to ML-KEM (FIPS 203)", status: "Urgent" },
  { asset: "Customer auth", encryption: "ECDSA P-256", algorithmType: "Asymmetric", qDayRisk: "Critical", priority: "P1", recommendedAction: "Deploy ML-DSA hybrid", status: "Urgent" },
  { asset: "RTGS gateway", encryption: "TLS 1.3 (ECDH)", algorithmType: "Key exchange", qDayRisk: "High", priority: "P2", recommendedAction: "Enable ML-KEM hybrid TLS", status: "Planned" },
  { asset: "ATM network", encryption: "3DES + RSA", algorithmType: "Mixed", qDayRisk: "High", priority: "P2", recommendedAction: "Upgrade AES-256 + ML-KEM", status: "Planned" },
  { asset: "Mobile banking", encryption: "ECDH exchange", algorithmType: "Asymmetric", qDayRisk: "Medium", priority: "P3", recommendedAction: "Hybrid PQC transition", status: "Queued" },
  { asset: "Internal SIEM", encryption: "AES-256-GCM", algorithmType: "Symmetric", qDayRisk: "Safe", priority: "—", recommendedAction: "No action needed", status: "Safe" },
  { asset: "Backup encryption", encryption: "AES-256", algorithmType: "Symmetric", qDayRisk: "Safe", priority: "—", recommendedAction: "Monitor Q-Day timeline", status: "Safe" },
  { asset: "Audit log signing", encryption: "SHA-256", algorithmType: "Hash", qDayRisk: "Safe", priority: "—", recommendedAction: "No action needed", status: "Safe" },
];

// ─── HNDL Events ──────────────────────────────────────────────────────────────

export const hndlEvents: HndlEvent[] = [
  { time: "2026-07-16 02:18", sourceIp: "103.42.81.44", volume: "840 MB", destination: "185.220.101.xx (Tor)", duration: "34 min", correlatedTxn: "NEFT ₹8,40,000 at 14:32", risk: "Critical" },
  { time: "2026-07-15 23:41", sourceIp: "198.11.222.17", volume: "1.2 GB", destination: "Unknown (encrypted)", duration: "58 min", correlatedTxn: "RTGS ₹22L next day", risk: "Critical" },
  { time: "2026-07-15 18:22", sourceIp: "45.132.19.88", volume: "320 MB", destination: "185.220.103.xx (Tor)", duration: "22 min", correlatedTxn: "UPI ₹95,000 at 14:21", risk: "High" },
  { time: "2026-07-14 04:11", sourceIp: "88.198.22.71", volume: "180 MB", destination: "45.153.160.xx", duration: "18 min", correlatedTxn: "None correlated", risk: "Medium" },
  { time: "2026-07-13 19:33", sourceIp: "103.156.22.99", volume: "95 MB", destination: "172.67.xx.xx", duration: "12 min", correlatedTxn: "None correlated", risk: "Medium" },
];

// ─── Generate HNDL chart data (48 hours) ─────────────────────────────────────

export function generateHndlChartData() {
  return Array.from({ length: 48 }, (_, i) => {
    let value = Math.floor(Math.random() * 40 + 40);
    if (i === 18) value = 840;
    if (i === 36) value = 1200;
    return { hour: i, value, label: `${String(i).padStart(2, "0")}:00` };
  });
}

// ─── Fraud Clusters ───────────────────────────────────────────────────────────

export const fraudClusters: FraudCluster[] = [
  { id: "C-1142", description: "Mule ring — 38 accounts", region: "Maharashtra / Gujarat", riskScore: 92, status: "CRITICAL" },
  { id: "C-1141", description: "Coordinated UPI micro-fraud", region: "Tamil Nadu", riskScore: 78, status: "HIGH" },
  { id: "C-1140", description: "Beneficiary-farming cluster", region: "Karnataka", riskScore: 64, status: "HIGH" },
  { id: "C-1139", description: "Device re-use across users", region: "Delhi NCR", riskScore: 51, status: "MEDIUM" },
  { id: "C-1138", description: "Synthetic identity ring", region: "Telangana", riskScore: 73, status: "HIGH" },
];

// ─── Cluster Details ──────────────────────────────────────────────────────────

export const clusterDetails: Record<string, ClusterDetail> = {
  "c-1142": {
    id: "C-1142", name: "Mule ring — 38 accounts", status: "CRITICAL", region: "Maharashtra / Gujarat",
    updatedAt: "09:39 IST", accountsInRing: 38, totalExposure: "₹4.2 Crore", riskScore: 92, daysActive: 24,
    members: [
      { accountId: "SBIN00012344", bank: "SBI", city: "Mumbai", txnCount: 34, amount: "₹42.1L", role: "Aggregator", riskScore: 94 },
      { accountId: "HDFC00018821", bank: "HDFC", city: "Pune", txnCount: 28, amount: "₹31.8L", role: "Collector", riskScore: 89 },
      { accountId: "ICIC00024411", bank: "ICICI", city: "Surat", txnCount: 22, amount: "₹24.4L", role: "Collector", riskScore: 84 },
      { accountId: "UTIB00033201", bank: "Axis", city: "Nashik", txnCount: 18, amount: "₹18.2L", role: "Collector", riskScore: 79 },
      { accountId: "KKBK00041122", bank: "Kotak", city: "Ahmedabad", txnCount: 15, amount: "₹14.6L", role: "Collector", riskScore: 74 },
      { accountId: "BARB00051034", bank: "BoB", city: "Vadodara", txnCount: 12, amount: "₹11.9L", role: "Layerer", riskScore: 68 },
      { accountId: "CNRB00061298", bank: "Canara", city: "Rajkot", txnCount: 10, amount: "₹9.4L", role: "Layerer", riskScore: 62 },
      { accountId: "PUNB00071566", bank: "PNB", city: "Surat", txnCount: 8, amount: "₹7.2L", role: "Layerer", riskScore: 58 },
      { accountId: "UBIN00081234", bank: "UBI", city: "Mumbai", txnCount: 7, amount: "₹5.8L", role: "Mule", riskScore: 51 },
      { accountId: "SBIN00091878", bank: "SBI", city: "Pune", txnCount: 6, amount: "₹4.3L", role: "Mule", riskScore: 47 },
    ],
    aiAnalysis: "This cluster exhibits characteristics of a coordinated mule network employing structured layering techniques. Accounts were enrolled in batches of 2–3 over 24 days to avoid transaction monitoring velocity triggers. The RTGS aggregation pattern (₹2–8L per account to a single ₹4.2 Cr outward transfer) matches the 'structuring' money laundering typology under PMLA. Geographic concentration in Maharashtra/Gujarat with beneficiaries in Karachi suggests cross-border hawala linkage. Recommend immediate freeze of all 38 accounts and SAR filing with FIU-IND under PMLA Section 12.",
    modelConfidence: "94.2% — based on 847 confirmed historical rings.",
    growthData: [2, 2, 3, 3, 5, 5, 7, 7, 8, 10, 12, 14, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 36, 38],
  },
  "c-1141": {
    id: "C-1141", name: "Coordinated UPI micro-fraud", status: "HIGH", region: "Tamil Nadu",
    updatedAt: "09:39 IST", accountsInRing: 14, totalExposure: "₹1.1 Crore", riskScore: 78, daysActive: 11,
    members: [
      { accountId: "SBIN00055411", bank: "SBI", city: "Chennai", txnCount: 42, amount: "₹18.4L", role: "Aggregator", riskScore: 88 },
      { accountId: "HDFC00066221", bank: "HDFC", city: "Madurai", txnCount: 31, amount: "₹12.2L", role: "Collector", riskScore: 81 },
      { accountId: "ICIC00077541", bank: "ICICI", city: "Coimbatore", txnCount: 24, amount: "₹9.8L", role: "Collector", riskScore: 76 },
      { accountId: "CNRB00088891", bank: "Canara", city: "Salem", txnCount: 18, amount: "₹7.6L", role: "Collector", riskScore: 71 },
      { accountId: "IOBA00099110", bank: "IOB", city: "Trichy", txnCount: 12, amount: "₹5.1L", role: "Layerer", riskScore: 64 },
    ],
    aiAnalysis: "This cluster uses a coordinated micro-fraud pattern — 14 accounts collectively executing thousands of small UPI transactions (₹200–₹2,000) that individually fall below fraud detection thresholds. The aggregate exposure is ₹1.1 Cr across Tamil Nadu. Transaction timing is synchronized to within 2-second windows, indicating bot-coordinated execution. Recommend account suspension and deep analysis of UPI handles receiving funds.",
    modelConfidence: "88.4% — based on 312 confirmed UPI micro-fraud rings.",
    growthData: [1, 1, 2, 2, 3, 4, 5, 6, 8, 10, 12, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14],
  },
  "c-1140": {
    id: "C-1140", name: "Beneficiary-farming cluster", status: "HIGH", region: "Karnataka",
    updatedAt: "09:39 IST", accountsInRing: 9, totalExposure: "₹68.4 Lakh", riskScore: 64, daysActive: 18,
    members: [
      { accountId: "SBIN00011122", bank: "SBI", city: "Bengaluru", txnCount: 27, amount: "₹14.2L", role: "Aggregator", riskScore: 74 },
      { accountId: "HDFC00022133", bank: "HDFC", city: "Mysuru", txnCount: 19, amount: "₹10.6L", role: "Collector", riskScore: 68 },
      { accountId: "BARB00033344", bank: "BoB", city: "Hubli", txnCount: 14, amount: "₹8.1L", role: "Collector", riskScore: 62 },
      { accountId: "CNRB00044455", bank: "Canara", city: "Mangaluru", txnCount: 11, amount: "₹6.4L", role: "Layerer", riskScore: 57 },
    ],
    aiAnalysis: "This cluster exploits beneficiary list farming — fake beneficiaries added to accounts over 18 days, gradually building trust scores. Once beneficiary addition rate limits reset, large transfers are initiated. Concentration in Karnataka with inward flows from Bengaluru-based corporate accounts suggests insider facilitation. Recommend beneficiary audit and enhanced monitoring for 60 days.",
    modelConfidence: "81.7% — based on 198 confirmed beneficiary-farming cases.",
    growthData: [1, 1, 2, 3, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9],
  },
  "c-1139": {
    id: "C-1139", name: "Device re-use across users", status: "MEDIUM", region: "Delhi NCR",
    updatedAt: "09:39 IST", accountsInRing: 6, totalExposure: "₹22.8 Lakh", riskScore: 51, daysActive: 7,
    members: [
      { accountId: "HDFC00091122", bank: "HDFC", city: "Delhi", txnCount: 16, amount: "₹6.4L", role: "Aggregator", riskScore: 61 },
      { accountId: "ICIC00091133", bank: "ICICI", city: "Noida", txnCount: 11, amount: "₹4.8L", role: "Collector", riskScore: 55 },
      { accountId: "SBIN00091144", bank: "SBI", city: "Gurugram", txnCount: 9, amount: "₹3.9L", role: "Collector", riskScore: 49 },
      { accountId: "PUNB00091155", bank: "PNB", city: "Faridabad", txnCount: 7, amount: "₹3.1L", role: "Mule", riskScore: 44 },
    ],
    aiAnalysis: "Six distinct user accounts are being accessed from the same set of 3 device fingerprints across Delhi NCR. This device re-use pattern indicates either shared-device fraud (multiple mule accounts managed by one operator) or device spoofing. The risk score is moderate (51) as the transaction values are relatively lower. Recommend device-level investigation and cross-account linking analysis.",
    modelConfidence: "76.3% — based on 89 confirmed device-reuse clusters.",
    growthData: [1, 1, 2, 2, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
  },
  "c-1138": {
    id: "C-1138", name: "Synthetic identity ring", status: "HIGH", region: "Telangana",
    updatedAt: "09:39 IST", accountsInRing: 11, totalExposure: "₹84.2 Lakh", riskScore: 73, daysActive: 32,
    members: [
      { accountId: "SBIN00071122", bank: "SBI", city: "Hyderabad", txnCount: 29, amount: "₹19.2L", role: "Aggregator", riskScore: 83 },
      { accountId: "HDFC00071133", bank: "HDFC", city: "Secunderabad", txnCount: 22, amount: "₹14.1L", role: "Collector", riskScore: 78 },
      { accountId: "ICIC00071144", bank: "ICICI", city: "Warangal", txnCount: 17, amount: "₹10.8L", role: "Collector", riskScore: 72 },
      { accountId: "BARB00071155", bank: "BoB", city: "Nizamabad", txnCount: 12, amount: "₹7.4L", role: "Layerer", riskScore: 66 },
      { accountId: "CNRB00071166", bank: "Canara", city: "Karimnagar", txnCount: 8, amount: "₹4.9L", role: "Mule", riskScore: 58 },
    ],
    aiAnalysis: "This ring uses synthetic identities created using stitched PAN/Aadhaar combinations. Over 32 days, 11 accounts were used to receive inward IMPS/UPI funds and immediately forward them via RTGS. The identity construction pattern matches known fraud-as-a-service operator TTPs. Each account's KYC documents share common metadata signatures suggesting batch document fabrication. Recommend SAR filing and identity verification with UIDAI.",
    modelConfidence: "86.9% — based on 441 confirmed synthetic identity cases.",
    growthData: [1, 2, 3, 3, 4, 5, 6, 6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11],
  },
};

// ─── Fraud Patterns ───────────────────────────────────────────────────────────

export const fraudPatterns: FraudPattern[] = [
  { icon: "MapPin", title: "Geo-velocity attack", description: "Login then transfer 1,900 km away in 8 min — physically impossible.", incidents: 47, trend: "+18%", trendUp: true, severity: "CRITICAL" },
  { icon: "Smartphone", title: "SIM swap + rapid UPI drain", description: "SIM replaced, then 6 UPI txns in 4 min totaling ₹3.2L.", incidents: 23, trend: "+31%", trendUp: true, severity: "CRITICAL" },
  { icon: "Lock", title: "Credential stuffing storm", description: "800+ login attempts, 3 succeed → immediate transfers.", incidents: 12, trend: "+7%", trendUp: true, severity: "HIGH" },
  { icon: "GitBranch", title: "Mule account structuring", description: "Funds split ₹2–8L across 8 accounts in 90s, then single RTGS out.", incidents: 8, trend: "-4%", trendUp: false, severity: "HIGH" },
  { icon: "Clock", title: "Midnight RTGS anomaly", description: "₹14–22L RTGS at 2–4 AM from accounts with no prior night activity.", incidents: 34, trend: "+22%", trendUp: true, severity: "HIGH" },
];

// ─── Geographic Corridors ─────────────────────────────────────────────────────

export const geoCorridors: GeoCorridor[] = [
  { flags: "🇮🇳→🇵🇰", route: "Mumbai → Karachi", events: 247, exposure: "₹42.1L", trendPct: "+12%", trendUp: true },
  { flags: "🇮🇳→🇸🇬", route: "Delhi → Singapore", events: 184, exposure: "₹31.6L", trendPct: "+8%", trendUp: true },
  { flags: "🇮🇳→🇬🇧", route: "Pune → London", events: 142, exposure: "₹22.4L", trendPct: "+24%", trendUp: true },
  { flags: "🇮🇳→🇵🇰", route: "Bengaluru → Karachi", events: 96, exposure: "₹18.9L", trendPct: "+41%", trendUp: true },
  { flags: "🇮🇳→🇧🇩", route: "Hyderabad → Dhaka", events: 71, exposure: "₹12.6L", trendPct: "+6%", trendUp: true },
  { flags: "🇮🇳→🇷🇺", route: "Chennai → Moscow", events: 58, exposure: "₹9.8L", trendPct: "+33%", trendUp: true },
];

// ─── Overview timeline data ───────────────────────────────────────────────────

export function generateTimelineData() {
  const hours = ["00:00","02:00","04:00","06:00","08:00","10:00","12:00","14:00","16:00","18:00","20:00","22:00"];
  const secBase = [12,8,6,9,22,38,55,82,110,74,48,31];
  const txnBase = [4,3,2,4,14,28,41,68,89,52,34,22];
  return hours.map((h, i) => ({ hour: h, security: secBase[i], transactions: txnBase[i] }));
}

// ─── Weekly fraud chart data ──────────────────────────────────────────────────

export const weeklyFraudData = [
  { day: "Mon", ato: 14, upi: 22, phishing: 8, simSwap: 5, darkWeb: 3 },
  { day: "Tue", ato: 18, upi: 28, phishing: 11, simSwap: 6, darkWeb: 4 },
  { day: "Wed", ato: 21, upi: 31, phishing: 14, simSwap: 8, darkWeb: 5 },
  { day: "Thu", ato: 34, upi: 47, phishing: 19, simSwap: 12, darkWeb: 9 },
  { day: "Fri", ato: 41, upi: 52, phishing: 22, simSwap: 15, darkWeb: 11 },
  { day: "Sat", ato: 28, upi: 38, phishing: 16, simSwap: 9, darkWeb: 7 },
  { day: "Sun", ato: 19, upi: 24, phishing: 10, simSwap: 6, darkWeb: 4 },
];

// ─── ML model performance ─────────────────────────────────────────────────────

export const mlModelData = [
  { model: "Isolation Forest", precision: 0.71, recall: 0.68, f1: 0.69 },
  { model: "XGBoost", precision: 0.86, recall: 0.81, f1: 0.83 },
  { model: "Ensemble (Ours)", precision: 0.94, recall: 0.91, f1: 0.92 },
];

export function generateFprCurve() {
  return Array.from({ length: 20 }, (_, i) => ({
    iteration: i + 1,
    fpr: parseFloat((34 - (34 - 6.2) * (1 - Math.exp(-0.22 * i)) + (Math.random() * 1.5 - 0.75)).toFixed(2)),
  }));
}
