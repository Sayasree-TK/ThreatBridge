// ========================================
// HACKATHON DEMO - JSON DATA MODELS
// ========================================

// SOC User & Role Types (for authentication)
export type UserRole = 'soc_admin' | 'soc_analyst' | 'bank_officer' | 'executive';

export interface SOCUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
  active: boolean;
  createdAt: Date;
}

// Risk Severity & Score Types
export type RiskLevel = 'safe' | 'medium' | 'high' | 'critical';
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';
export type AlertType = 'fraud' | 'cyber' | 'behavioral' | 'rule_breach';
export type AccountStatus = 'active' | 'flagged' | 'frozen' | 'closed';
export type KYCStatus = 'verified' | 'pending' | 'rejected';
export type KYCLevel = 'basic' | 'full';

// ========================================
// BANK CUSTOMER / ACCOUNT DATA
// ========================================

export interface BankUser {
  id: string;
  accountNumber: string;
  name: string;
  email: string;
  phone: string;
  kycStatus: KYCStatus;
  kycLevel: KYCLevel;
  balance: number;
  accountStatus: AccountStatus;
  createdAt: string;
  lastLogin: string;
  primaryDevices: string[];
  primaryLocations: string[];
}

// ========================================
// TRANSACTION DATA
// ========================================

export interface Transaction {
  id: string;
  userId: string;
  accountNumber: string;
  type: 'debit' | 'credit';
  amount: number;
  currency: string;
  toAccount: string;
  beneficiaryName: string;
  channel: 'mobile' | 'web' | 'atm' | 'branch';
  timestamp: string;
  status: 'pending' | 'completed' | 'failed' | 'frozen';
  deviceId: string;
  deviceType: 'mobile' | 'desktop' | 'atm';
  ipAddress: string;
  location: {
    city: string;
    country: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  riskScore: number;
  flagged: boolean;
}

// ========================================
// DEVICE DATA
// ========================================

export interface Device {
  id: string;
  userId: string;
  deviceType: 'mobile' | 'desktop' | 'atm';
  deviceName: string;
  fingerprint: string;
  firstSeen: string;
  lastSeen: string;
  trusted: boolean;
  ipAddress: string;
  userAgent: string;
}

// ========================================
// CYBERSECURITY EVENT DATA
// ========================================

export type CyberEventType = 
  | 'suspicious_login'
  | 'malware_detection'
  | 'phishing_attempt'
  | 'failed_login'
  | 'unauthorized_access'
  | 'password_change'
  | 'data_breach'
  | 'ddos_attack';

export interface CyberEvent {
  id: string;
  userId: string;
  eventType: CyberEventType;
  severity: AlertSeverity;
  timestamp: string;
  description: string;
  ipAddress: string;
  deviceId: string;
  location: {
    city: string;
    country: string;
  };
  resolved: boolean;
  details: Record<string, any>;
}

// ========================================
// ALERT DATA
// ========================================

export type AlertStatus = 'open' | 'investigating' | 'resolved' | 'false_positive';

export interface Alert {
  id: string;
  userId: string;
  accountNumber: string;
  title: string;
  severity: AlertSeverity;
  type: AlertType;
  status: AlertStatus;
  riskScore: number;
  confidence: number;
  createdAt: string;
  resolvedAt?: string;
  triggeredRules: string[];
  relatedTransactions: string[];
  relatedCyberEvents: string[];
  description: string;
  recommendation: string;
}

// ========================================
// RISK SCORE DATA
// ========================================

export interface RiskScoreBreakdown {
  loginRisk: number;
  transactionRisk: number;
  deviceRisk: number;
  behaviorRisk: number;
  cyberAlertRisk: number;
}

export interface RiskScore {
  id: string;
  userId: string;
  accountNumber: string;
  timestamp: string;
  totalScore: number;
  riskLevel: RiskLevel;
  confidence: number;
  breakdown: RiskScoreBreakdown;
  triggeredRules: string[];
  primaryConcerns: string[];
}

// ========================================
// INVESTIGATION DATA (dynamically generated)
// ========================================

export interface Investigation {
  id: string;
  alertId: string;
  userId: string;
  accountNumber: string;
  analyst: string;
  status: 'open' | 'in_progress' | 'resolved' | 'escalated';
  timeline: Array<{
    timestamp: string;
    action: string;
    details: string;
    actor: string;
  }>;
  findings: string;
  recommendation: string;
  resolution?: 'false_positive' | 'confirmed_fraud' | 'escalated';
  createdAt: string;
  updatedAt: string;
}

// AI Engine Types
export interface GeminiStatus {
  connected: boolean;
  model: string;
  requestsProcessed: number;
  avgResponseTime: number;
  lastAnalysisTime?: Date;
  systemHealth: 'healthy' | 'degraded' | 'error';
  confidenceAverage: number;
}

// Automation Types
export type AutomationTrigger = 'medium' | 'high' | 'critical';
export type AutomationAction = 'alert' | 'verify' | 'freeze' | 'escalate';

export interface AutomationRule {
  id: string;
  name: string;
  trigger: AutomationTrigger;
  action: AutomationAction;
  enabled: boolean;
  createdAt: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

// ========================================
// GEMINI AI ANALYSIS TYPES
// ========================================

export interface AIAnalysis {
  summary: string;
  explanation: string;
  recommendation: string;
  suggestedAction: 'monitor' | 'verify' | 'freeze' | 'escalate';
  confidence: number;
}

// ========================================
// DATA LOADERS (JSON file types)
// ========================================

export interface DataStore {
  users: BankUser[];
  transactions: Transaction[];
  devices: Device[];
  cyberEvents: CyberEvent[];
  alerts: Alert[];
  riskScores: RiskScore[];
}
