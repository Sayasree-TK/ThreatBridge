/**
 * Risk Scoring Service - Dynamic Risk Calculation
 * Analyzes JSON data to generate real-time risk scores
 */

import type {
  BankUser,
  Transaction,
  Device,
  CyberEvent,
  RiskLevel,
  RiskScoreBreakdown,
} from '@/types';
import {
  getUserById,
  getTransactionsByUserId,
  getDevicesByUserId,
  getCyberEventsByUserId,
} from './data-loader';
import { evaluateRisk, getRiskLevel } from './risk-engine';

export interface DynamicRiskResult {
  userId: string;
  accountNumber: string;
  totalScore: number;
  riskLevel: RiskLevel;
  confidence: number;
  breakdown: RiskScoreBreakdown;
  triggeredRules: string[];
  primaryConcerns: string[];
  recommendations: string[];
}

/**
 * Calculate dynamic risk score for a user based on recent activity
 */
export async function calculateUserRiskScore(
  userId: string
): Promise<DynamicRiskResult | null> {
  try {
    const user = await getUserById(userId);
    if (!user) return null;

    const [transactions, devices, cyberEvents] = await Promise.all([
      getTransactionsByUserId(userId),
      getDevicesByUserId(userId),
      getCyberEventsByUserId(userId),
    ]);

    // Analyze recent transactions (last 24 hours)
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const recentTransactions = transactions.filter(
      (t) => new Date(t.timestamp) > oneDayAgo
    );

    // Analyze login patterns
    const failedLogins = cyberEvents.filter(
      (e) =>
        e.eventType === 'failed_login' &&
        new Date(e.timestamp) > oneDayAgo &&
        !e.resolved
    ).length;

    // Check for new country login
    const recentLocations = recentTransactions.map((t) => t.location.country);
    const primaryCountries = user.primaryLocations.map(() => 'India'); // Assume primary is India
    const newCountry = recentLocations.some(
      (loc) => !primaryCountries.includes(loc)
    );

    // Check for new device
    const recentDevices = recentTransactions.map((t) => t.deviceId);
    const newDevice = recentDevices.some(
      (d) => !user.primaryDevices.includes(d)
    );

    // Check for high-value transactions
    const highTransactionAmount = Math.max(
      ...recentTransactions.map((t) => t.amount),
      0
    );

    // Check for unusual hours (midnight to 6am)
    const unusualHours = recentTransactions.some((t) => {
      const hour = new Date(t.timestamp).getHours();
      return hour >= 0 && hour < 6;
    });

    // Check velocity spike (multiple transactions in short time)
    const velocitySpikeCount = recentTransactions.length;
    const velocityTimeWindow = 5; // minutes

    // Check device count
    const concurrentDevices = devices.length;

    // Check for malware
    const malware = cyberEvents.some(
      (e) =>
        e.eventType === 'malware_detection' &&
        new Date(e.timestamp) > oneDayAgo &&
        !e.resolved
    );

    // Check for cyber alerts
    const cyberAlert = cyberEvents.some(
      (e) =>
        ['suspicious_login', 'unauthorized_access'].includes(e.eventType) &&
        new Date(e.timestamp) > oneDayAgo &&
        !e.resolved
    );

    // Evaluate risk using risk engine
    const riskResult = evaluateRisk({
      failedLogins,
      newCountry,
      newDevice,
      transactionAmount: highTransactionAmount,
      transactionHour: unusualHours ? 2 : 12,
      velocitySpike: {
        count: velocitySpikeCount,
        timeWindow: velocityTimeWindow,
      },
      concurrentDevices,
      malware,
      cyberAlert,
    });

    // Generate recommendations based on risk level
    const recommendations = generateRecommendations(
      riskResult.level,
      riskResult.triggeredRules
    );

    return {
      userId: user.id,
      accountNumber: user.accountNumber,
      totalScore: riskResult.totalScore,
      riskLevel: riskResult.level,
      confidence: riskResult.confidence,
      breakdown: riskResult.factors,
      triggeredRules: riskResult.triggeredRules,
      primaryConcerns: riskResult.primaryConcerns,
      recommendations,
    };
  } catch (error) {
    console.error('Error calculating risk score:', error);
    return null;
  }
}

/**
 * Generate recommendations based on risk level
 */
function generateRecommendations(
  riskLevel: RiskLevel,
  triggeredRules: string[]
): string[] {
  const recommendations: string[] = [];

  if (riskLevel === 'critical') {
    recommendations.push('IMMEDIATE ACTION: Freeze account');
    recommendations.push('Notify SOC team and customer immediately');
    recommendations.push('Escalate to fraud investigation team');
    recommendations.push('Require admin approval to unfreeze');
  } else if (riskLevel === 'high') {
    recommendations.push('Flag account for review');
    recommendations.push('Require additional verification for transactions');
    recommendations.push('Contact customer for confirmation');
    recommendations.push('Enable enhanced monitoring');
  } else if (riskLevel === 'medium') {
    recommendations.push('Monitor account activity closely');
    recommendations.push('Send security alert notification to customer');
    recommendations.push('Enable transaction alerts');
  } else {
    recommendations.push('Continue normal monitoring');
  }

  // Add rule-specific recommendations
  if (triggeredRules.includes('new_country')) {
    recommendations.push('Verify customer travel status');
  }
  if (triggeredRules.includes('malware')) {
    recommendations.push('Recommend device security scan');
  }
  if (triggeredRules.includes('failed_logins')) {
    recommendations.push('Force password reset');
  }

  return recommendations;
}

/**
 * Batch calculate risk scores for all users
 */
export async function calculateAllUserRiskScores(): Promise<
  DynamicRiskResult[]
> {
  const { loadUsers } = await import('./data-loader');
  const users = await loadUsers();

  const results = await Promise.all(
    users.map((user) => calculateUserRiskScore(user.id))
  );

  return results.filter((r) => r !== null) as DynamicRiskResult[];
}

/**
 * Get risk score summary statistics
 */
export async function getRiskScoreSummary() {
  const scores = await calculateAllUserRiskScores();

  const summary = {
    total: scores.length,
    safe: scores.filter((s) => s.riskLevel === 'safe').length,
    medium: scores.filter((s) => s.riskLevel === 'medium').length,
    high: scores.filter((s) => s.riskLevel === 'high').length,
    critical: scores.filter((s) => s.riskLevel === 'critical').length,
    averageScore:
      scores.reduce((sum, s) => sum + s.totalScore, 0) / scores.length || 0,
    highestRisk: scores.reduce(
      (max, s) => (s.totalScore > max.totalScore ? s : max),
      scores[0]
    ),
  };

  return summary;
}

/**
 * Analyze transaction risk in real-time
 */
export async function analyzeTransactionRisk(transaction: Transaction): Promise<{
  riskScore: number;
  riskLevel: RiskLevel;
  flagged: boolean;
  reasons: string[];
}> {
  const reasons: string[] = [];
  let riskScore = 0;

  // High amount
  if (transaction.amount > 70000) {
    riskScore += 25;
    reasons.push(`High transaction amount: ₹${transaction.amount.toLocaleString()}`);
  }

  // Unusual hours
  const hour = new Date(transaction.timestamp).getHours();
  if (hour >= 0 && hour < 6) {
    riskScore += 15;
    reasons.push('Transaction at unusual hours (midnight-6am)');
  }

  // Foreign country
  if (transaction.location.country !== 'India') {
    riskScore += 30;
    reasons.push(`Transaction from foreign country: ${transaction.location.country}`);
  }

  // Already flagged
  if (transaction.flagged) {
    riskScore += 20;
    reasons.push('Transaction pre-flagged by system');
  }

  const riskLevel = getRiskLevel(riskScore);
  const flagged = riskScore > 50;

  return { riskScore, riskLevel, flagged, reasons };
}
