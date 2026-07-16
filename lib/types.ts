// ─── Alert Types ────────────────────────────────────────────────────────────

export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "RESOLVED";

export interface ShapFactor {
  label: string;
  percentage: number;
  description: string;
}

export interface TimelineEvent {
  time: string;
  description: string;
  source: string;
  isHighlight?: boolean;
}

export interface Alert {
  id: string;
  severity: Severity;
  timestamp: string;
  title: string;
  chain: [string, string, string];
  shap: ShapFactor[];
  timeline: TimelineEvent[];
  userId: string;
  threatScore: number;
  fundsAtRisk: string;
  relatedAccount?: string;
  isNew?: boolean;
}

// ─── Correlation Table Row ───────────────────────────────────────────────────

export interface CorrelationRow {
  time: string;
  userId: string;
  securityEvent: string;
  transaction: string;
  score: number;
  status: Severity;
}

// ─── Quantum Types ───────────────────────────────────────────────────────────

export type QDayRisk = "Critical" | "High" | "Medium" | "Safe";
export type AssetStatus = "Urgent" | "Planned" | "Queued" | "Safe";

export interface QuantumAsset {
  asset: string;
  encryption: string;
  algorithmType: string;
  qDayRisk: QDayRisk;
  priority: string;
  recommendedAction: string;
  status: AssetStatus;
}

export interface HndlEvent {
  time: string;
  sourceIp: string;
  volume: string;
  destination: string;
  duration: string;
  correlatedTxn: string;
  risk: "Critical" | "High" | "Medium";
}

// ─── Fraud Types ─────────────────────────────────────────────────────────────

export type ClusterStatus = "CRITICAL" | "HIGH" | "MEDIUM";

export interface FraudCluster {
  id: string;
  description: string;
  region: string;
  riskScore: number;
  status: ClusterStatus;
}

export interface ClusterMember {
  accountId: string;
  bank: string;
  city: string;
  txnCount: number;
  amount: string;
  role: string;
  riskScore: number;
}

export interface ClusterDetail {
  id: string;
  name: string;
  status: ClusterStatus;
  region: string;
  updatedAt: string;
  accountsInRing: number;
  totalExposure: string;
  riskScore: number;
  daysActive: number;
  members: ClusterMember[];
  aiAnalysis: string;
  modelConfidence: string;
  growthData: number[];
}

export interface FraudPattern {
  icon: string;
  title: string;
  description: string;
  incidents: number;
  trend: string;
  trendUp: boolean;
  severity: "CRITICAL" | "HIGH";
}

export interface GeoCorridor {
  flags: string;
  route: string;
  events: number;
  exposure: string;
  trendPct: string;
  trendUp: boolean;
}
