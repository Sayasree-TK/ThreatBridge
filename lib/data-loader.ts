/**
 * Data Access Layer - JSON File Loaders
 * Loads data from static JSON files for hackathon demo
 */

import { promises as fs } from 'fs';
import path from 'path';
import type {
  BankUser,
  Transaction,
  Device,
  CyberEvent,
  Alert,
  RiskScore,
  DataStore,
} from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');

/**
 * Load all users from users.json
 */
export async function loadUsers(): Promise<BankUser[]> {
  try {
    const filePath = path.join(DATA_DIR, 'users.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading users:', error);
    return [];
  }
}

/**
 * Load all transactions from transactions.json
 */
export async function loadTransactions(): Promise<Transaction[]> {
  try {
    const filePath = path.join(DATA_DIR, 'transactions.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading transactions:', error);
    return [];
  }
}

/**
 * Load all devices from devices.json
 */
export async function loadDevices(): Promise<Device[]> {
  try {
    const filePath = path.join(DATA_DIR, 'devices.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading devices:', error);
    return [];
  }
}

/**
 * Load all cyber events from cyber_events.json
 */
export async function loadCyberEvents(): Promise<CyberEvent[]> {
  try {
    const filePath = path.join(DATA_DIR, 'cyber_events.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading cyber events:', error);
    return [];
  }
}

/**
 * Load all alerts from alerts.json
 */
export async function loadAlerts(): Promise<Alert[]> {
  try {
    const filePath = path.join(DATA_DIR, 'alerts.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading alerts:', error);
    return [];
  }
}

/**
 * Load all risk scores from risk_scores.json
 */
export async function loadRiskScores(): Promise<RiskScore[]> {
  try {
    const filePath = path.join(DATA_DIR, 'risk_scores.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading risk scores:', error);
    return [];
  }
}

/**
 * Load all data at once
 */
export async function loadAllData(): Promise<DataStore> {
  const [users, transactions, devices, cyberEvents, alerts, riskScores] =
    await Promise.all([
      loadUsers(),
      loadTransactions(),
      loadDevices(),
      loadCyberEvents(),
      loadAlerts(),
      loadRiskScores(),
    ]);

  return {
    users,
    transactions,
    devices,
    cyberEvents,
    alerts,
    riskScores,
  };
}

// ========================================
// QUERY HELPERS
// ========================================

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<BankUser | null> {
  const users = await loadUsers();
  return users.find((u) => u.id === userId) || null;
}

/**
 * Get user by account number
 */
export async function getUserByAccountNumber(
  accountNumber: string
): Promise<BankUser | null> {
  const users = await loadUsers();
  return users.find((u) => u.accountNumber === accountNumber) || null;
}

/**
 * Get transactions for a user
 */
export async function getTransactionsByUserId(
  userId: string
): Promise<Transaction[]> {
  const transactions = await loadTransactions();
  return transactions.filter((t) => t.userId === userId);
}

/**
 * Get devices for a user
 */
export async function getDevicesByUserId(userId: string): Promise<Device[]> {
  const devices = await loadDevices();
  return devices.filter((d) => d.userId === userId);
}

/**
 * Get cyber events for a user
 */
export async function getCyberEventsByUserId(
  userId: string
): Promise<CyberEvent[]> {
  const events = await loadCyberEvents();
  return events.filter((e) => e.userId === userId);
}

/**
 * Get alerts for a user
 */
export async function getAlertsByUserId(userId: string): Promise<Alert[]> {
  const alerts = await loadAlerts();
  return alerts.filter((a) => a.userId === userId);
}

/**
 * Get risk score for a user
 */
export async function getRiskScoreByUserId(
  userId: string
): Promise<RiskScore | null> {
  const riskScores = await loadRiskScores();
  // Get most recent risk score
  const userScores = riskScores.filter((r) => r.userId === userId);
  if (userScores.length === 0) return null;
  
  return userScores.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )[0];
}

/**
 * Get alert by ID
 */
export async function getAlertById(alertId: string): Promise<Alert | null> {
  const alerts = await loadAlerts();
  return alerts.find((a) => a.id === alertId) || null;
}

/**
 * Get transaction by ID
 */
export async function getTransactionById(
  transactionId: string
): Promise<Transaction | null> {
  const transactions = await loadTransactions();
  return transactions.find((t) => t.id === transactionId) || null;
}

/**
 * Get cyber event by ID
 */
export async function getCyberEventById(
  eventId: string
): Promise<CyberEvent | null> {
  const events = await loadCyberEvents();
  return events.find((e) => e.id === eventId) || null;
}

// ========================================
// STATISTICS & AGGREGATIONS
// ========================================

/**
 * Get high-risk users (risk score > 60)
 */
export async function getHighRiskUsers(): Promise<
  Array<{ user: BankUser; riskScore: RiskScore }>
> {
  const users = await loadUsers();
  const riskScores = await loadRiskScores();

  const highRiskUsers = riskScores
    .filter((rs) => rs.totalScore > 60)
    .map((rs) => {
      const user = users.find((u) => u.id === rs.userId);
      return user ? { user, riskScore: rs } : null;
    })
    .filter((item) => item !== null) as Array<{
    user: BankUser;
    riskScore: RiskScore;
  }>;

  return highRiskUsers.sort((a, b) => b.riskScore.totalScore - a.riskScore.totalScore);
}

/**
 * Get open alerts count
 */
export async function getOpenAlertsCount(): Promise<number> {
  const alerts = await loadAlerts();
  return alerts.filter((a) => a.status === 'open').length;
}

/**
 * Get critical alerts
 */
export async function getCriticalAlerts(): Promise<Alert[]> {
  const alerts = await loadAlerts();
  return alerts.filter((a) => a.severity === 'critical' && a.status !== 'resolved');
}

/**
 * Get flagged transactions
 */
export async function getFlaggedTransactions(): Promise<Transaction[]> {
  const transactions = await loadTransactions();
  return transactions.filter((t) => t.flagged === true);
}

/**
 * Get unresolved cyber events
 */
export async function getUnresolvedCyberEvents(): Promise<CyberEvent[]> {
  const events = await loadCyberEvents();
  return events.filter((e) => e.resolved === false);
}
