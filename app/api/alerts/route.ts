/**
 * Alerts API Route
 * GET /api/alerts - List all alerts with filtering
 */

import { NextResponse } from 'next/server';
import { loadAlerts } from '@/lib/data-loader';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const severity = searchParams.get('severity');

    let alerts = await loadAlerts();

    // Filter by status
    if (status) {
      alerts = alerts.filter((a) => a.status === status);
    }

    // Filter by severity
    if (severity) {
      alerts = alerts.filter((a) => a.severity === severity);
    }

    // Sort by created date (newest first)
    alerts.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({
      success: true,
      data: alerts,
      count: alerts.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to load alerts',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
