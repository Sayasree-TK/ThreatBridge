/**
 * Threat Correlation Engine
 * Correlates transactions, cyber events, and behavioral patterns
 * to detect sophisticated fraud and cyber threats
 */

import type {
  BankUser,
  Transaction,
  CyberEvent,
  Alert,
  AlertSeverity,
} from '@/types';
import {
  getUserById,
  getTransactionsByUserId,
  getCyberEventsByUserId,
  getDevicesByUserId,
} from './data-loader';

export interface CorrelationResult {
  userId: string;
  accountNumber: string;
  correlationType: 'fraud' | 'cyber' | 'behavioral' | 'combined';
  severity: AlertSeverity;
  confidence: number;
  title: string;
  description: string;
  evidence: CorrelationEvidence[];
  recommendation: string;
}

export interface CorrelationEvidence {
  type: 'transaction' | 'cyber_event' | 'device' | 'pattern';
  id: string;
  timestamp: string;
  description: string;
  riskContribution: number;
}

/**
 * Correlate all threat indicators for a user
 */
export async function correlateThreats(
  userId: string
): Promise<CorrelationResult[]> {
  const user = await getUserById(userId);
  if (!user) return [];

  const [transactions, cyberEvents, devices] = await Promise.all([
    getTransactionsByUserId(userId),
    getCyberEventsByUserId(userId),
    getDevicesByUserId(userId),
  ]);

  const correlations: CorrelationResult[] = [];

  // 1. Correlate malware + high-value transaction
  const malwareCorrelation = await correlateMalwareAndTransactions(
    user,
    transactions,
    cyberEvents
  );
  if (malwareCorrelation) correlations.push(malwareCorrelation);

  // 2. Correlate failed logins + foreign transaction
  const foreignAccessCorrelation = await correlateForeignAccess(
    user,
    transactions,
    cyberEvents
  );
  if (foreignAccessCorrelation) correlations.push(foreignAccessCorrelation);

  // 3. Correlate multiple devices + velocity spike
  const velocityCorrelation = await correlateVelocityAnomaly(
    user,
    transactions,
    devices
  );
  if (velocityCorrelation) correlations.push(velocityCorrelation);

  // 4. Correlate unusual hours + new device
  const nightActivityCorrelation = await correlateNightActivity(
    user,
    transactions,
    cyberEvents
  );
  if (nightActivityCorrelation) correlations.push(nightActivityCorrelation);

  return correlations;
}

/**
 * Correlate malware detection with subsequent transactions
 */
async function correlateMalwareAndTransactions(
  user: BankUser,
  transactions: Transaction[],
  cyberEvents: CyberEvent[]
): Promise<CorrelationResult | null> {
  const malwareEvents = cyberEvents.filter(
    (e) => e.eventType === 'malware_detection' && !e.resolved
  );

  if (malwareEvents.length === 0) return null;

  // Find transactions after malware detection
  const malwareTimestamp = new Date(malwareEvents[0].timestamp);
  const suspiciousTransactions = transactions.filter(
    (t) => new Date(t.timestamp) > malwareTimestamp && t.amount > 50000
  );

  if (suspiciousTransactions.length === 0) return null;

  const evidence: CorrelationEvidence[] = [
    {
      type: 'cyber_event',
      id: malwareEvents[0].id,
      timestamp: malwareEvents[0].timestamp,
      description: 'Banking Trojan detected on user device',
      riskContribution: 40,
    },
    ...suspiciousTransactions.map((t) => ({
      type: 'transaction' as const,
      id: t.id,
      timestamp: t.timestamp,
      description: `High-value transaction: ₹${t.amount.toLocaleString()} to ${t.beneficiaryName}`,
      riskContribution: 35,
    })),
  ];

  return {
    userId: user.id,
    accountNumber: user.accountNumber,
    correlationType: 'combined',
    severity: 'critical',
    confidence: 0.96,
    title: 'Critical: Malware + High-Value Transaction',
    description: `Banking Trojan detected followed by ₹${suspiciousTransactions[0].amount.toLocaleString()} transaction. Possible account compromise.`,
    evidence,
    recommendation: 'Freeze account immediately. Contact customer. Initiate fraud investigation.',
  };
}

/**
 * Correlate foreign access attempts with transactions
 */
async function correlateForeignAccess(
  user: BankUser,
  transactions: Transaction[],
  cyberEvents: CyberEvent[]
): Promise<CorrelationResult | null> {
  const foreignTransactions = transactions.filter(
    (t) => t.location.country !== 'India'
  );

  if (foreignTransactions.length === 0) return null;

  const suspiciousLogins = cyberEvents.filter(
    (e) =>
      (e.eventType === 'suspicious_login' || e.eventType === 'failed_login') &&
      e.location.country !== 'India' &&
      !e.resolved
  );

  const evidence: CorrelationEvidence[] = [
    ...suspiciousLogins.map((e) => ({
      type: 'cyber_event' as const,
      id: e.id,
      timestamp: e.timestamp,
      description: `${e.eventType} from ${e.location.city}, ${e.location.country}`,
      riskContribution: 30,
    })),
    ...foreignTransactions.map((t) => ({
      type: 'transaction' as const,
      id: t.id,
      timestamp: t.timestamp,
      description: `Transaction from ${t.location.city}, ${t.location.country}: ₹${t.amount.toLocaleString()}`,
      riskContribution: 35,
    })),
  ];

  const totalAmount = foreignTransactions.reduce((sum, t) => sum + t.amount, 0);

  return {
    userId: user.id,
    accountNumber: user.accountNumber,
    correlationType: 'fraud',
    severity: 'critical',
    confidence: 0.92,
    title: 'Suspicious Foreign Transaction Detected',
    description: `Multiple login attempts from ${foreignTransactions[0].location.country} followed by ₹${totalAmount.toLocaleString()} in transactions.`,
    evidence,
    recommendation: 'Freeze account. Verify customer travel status. Contact immediately.',
  };
}

/**
 * Correlate transaction velocity with device switching
 */
async function correlateVelocityAnomaly(
  user: BankUser,
  transactions: Transaction[],
  devices: any[]
): Promise<CorrelationResult | null> {
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const recentTransactions = transactions.filter(
    (t) => new Date(t.timestamp) > oneHourAgo
  );

  if (recentTransactions.length < 3) return null;

  const uniqueDevices = new Set(recentTransactions.map((t) => t.deviceId));

  if (uniqueDevices.size < 2) return null;

  const evidence: CorrelationEvidence[] = [
    {
      type: 'pattern',
      id: 'velocity_spike',
      timestamp: new Date().toISOString(),
      description: `${recentTransactions.length} transactions in last hour from ${uniqueDevices.size} different devices`,
      riskContribution: 30,
    },
    ...recentTransactions.map((t) => ({
      type: 'transaction' as const,
      id: t.id,
      timestamp: t.timestamp,
      description: `₹${t.amount.toLocaleString()} from ${t.deviceType}`,
      riskContribution: 15,
    })),
  ];

  const totalAmount = recentTransactions.reduce((sum, t) => sum + t.amount, 0);

  return {
    userId: user.id,
    accountNumber: user.accountNumber,
    correlationType: 'behavioral',
    severity: 'high',
    confidence: 0.85,
    title: 'Multiple Device Access Pattern',
    description: `Account accessed from ${uniqueDevices.size} devices in 1 hour with ${recentTransactions.length} transactions totaling ₹${totalAmount.toLocaleString()}.`,
    evidence,
    recommendation: 'Require additional verification. Enable transaction alerts.',
  };
}

/**
 * Correlate night-time activity with new devices
 */
async function correlateNightActivity(
  user: BankUser,
  transactions: Transaction[],
  cyberEvents: CyberEvent[]
): Promise<CorrelationResult | null> {
  const nightTransactions = transactions.filter((t) => {
    const hour = new Date(t.timestamp).getHours();
    return hour >= 0 && hour < 6;
  });

  if (nightTransactions.length === 0) return null;

  const newDeviceTransactions = nightTransactions.filter(
    (t) => !user.primaryDevices.includes(t.deviceId)
  );

  if (newDeviceTransactions.length === 0) return null;

  const evidence: CorrelationEvidence[] = newDeviceTransactions.map((t) => ({
    type: 'transaction' as const,
    id: t.id,
    timestamp: t.timestamp,
    description: `₹${t.amount.toLocaleString()} at ${new Date(t.timestamp).toLocaleTimeString()} from new device`,
    riskContribution: 25,
  }));

  const totalAmount = newDeviceTransactions.reduce((sum, t) => sum + t.amount, 0);

  return {
    userId: user.id,
    accountNumber: user.accountNumber,
    correlationType: 'behavioral',
    severity: 'high',
    confidence: 0.78,
    title: 'Unusual Night Activity from New Device',
    description: `${newDeviceTransactions.length} transactions totaling ₹${totalAmount.toLocaleString()} between midnight-6am from unrecognized device.`,
    evidence,
    recommendation: 'Contact customer for verification. Monitor closely.',
  };
}

/**
 * Generate correlation summary for dashboard
 */
export async function generateCorrelationSummary() {
  const { loadUsers } = await import('./data-loader');
  const users = await loadUsers();

  const allCorrelations = await Promise.all(
    users.map((u) => correlateThreats(u.id))
  );

  const flatCorrelations = allCorrelations.flat();

  return {
    total: flatCorrelations.length,
    critical: flatCorrelations.filter((c) => c.severity === 'critical').length,
    high: flatCorrelations.filter((c) => c.severity === 'high').length,
    medium: flatCorrelations.filter((c) => c.severity === 'medium').length,
    byType: {
      fraud: flatCorrelations.filter((c) => c.correlationType === 'fraud').length,
      cyber: flatCorrelations.filter((c) => c.correlationType === 'cyber').length,
      behavioral: flatCorrelations.filter((c) => c.correlationType === 'behavioral')
        .length,
      combined: flatCorrelations.filter((c) => c.correlationType === 'combined')
        .length,
    },
    topThreats: flatCorrelations
      .sort((a, b) => {
        const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return severityOrder[b.severity] - severityOrder[a.severity];
      })
      .slice(0, 5),
  };
}
