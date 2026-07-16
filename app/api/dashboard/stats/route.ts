/**
 * Dashboard Statistics API Route
 * GET /api/dashboard/stats - Get overview statistics for dashboard
 */

import { NextResponse } from 'next/server';
import {
  loadUsers,
  loadAlerts,
  loadTransactions,
  getCriticalAlerts,
  getFlaggedTransactions,
  getHighRiskUsers,
  getOpenAlertsCount,
} from '@/lib/data-loader';
import { getRiskScoreSummary } from '@/lib/risk-scoring-service';

export async function GET() {
  try {
    const [
      users,
      alerts,
      transactions,
      criticalAlerts,
      flaggedTransactions,
      highRiskUsers,
      openAlertsCount,
      riskSummary,
    ] = await Promise.all([
      loadUsers(),
      loadAlerts(),
      loadTransactions(),
      getCriticalAlerts(),
      getFlaggedTransactions(),
      getHighRiskUsers(),
      getOpenAlertsCount(),
      getRiskScoreSummary(),
    ]);

    // Calculate additional metrics
    const totalTransactionVolume = transactions.reduce(
      (sum, t) => sum + t.amount,
      0
    );

    const recentAlerts = alerts.filter((a) => {
      const alertDate = new Date(a.createdAt);
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return alertDate > oneDayAgo;
    });

    const alertsByStatus = {
      open: alerts.filter((a) => a.status === 'open').length,
      investigating: alerts.filter((a) => a.status === 'investigating').length,
      resolved: alerts.filter((a) => a.status === 'resolved').length,
      false_positive: alerts.filter((a) => a.status === 'false_positive').length,
    };

    const alertsBySeverity = {
      low: alerts.filter((a) => a.severity === 'low').length,
      medium: alerts.filter((a) => a.severity === 'medium').length,
      high: alerts.filter((a) => a.severity === 'high').length,
      critical: alerts.filter((a) => a.severity === 'critical').length,
    };

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalUsers: users.length,
          totalAlerts: alerts.length,
          openAlerts: openAlertsCount,
          criticalAlerts: criticalAlerts.length,
          totalTransactions: transactions.length,
          flaggedTransactions: flaggedTransactions.length,
          highRiskUsers: highRiskUsers.length,
          totalTransactionVolume,
        },
        alerts: {
          byStatus: alertsByStatus,
          bySeverity: alertsBySeverity,
          recent: recentAlerts.length,
        },
        risk: riskSummary,
        topThreats: criticalAlerts.slice(0, 5),
        highRiskAccounts: highRiskUsers.slice(0, 10),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to load dashboard statistics',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
