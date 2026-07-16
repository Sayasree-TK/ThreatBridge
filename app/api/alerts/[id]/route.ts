/**
 * Alert Details API Route
 * GET /api/alerts/[id] - Get alert with full context
 */

import { NextResponse } from 'next/server';
import {
  getAlertById,
  getUserById,
  getTransactionById,
  getCyberEventById,
} from '@/lib/data-loader';

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const alertId = params.id;
    const alert = await getAlertById(alertId);

    if (!alert) {
      return NextResponse.json(
        {
          success: false,
          error: 'Alert not found',
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      );
    }

    // Get related data
    const user = await getUserById(alert.userId);

    // Get related transactions
    const relatedTransactions = await Promise.all(
      alert.relatedTransactions.map((txnId) => getTransactionById(txnId))
    );

    // Get related cyber events
    const relatedCyberEvents = await Promise.all(
      alert.relatedCyberEvents.map((eventId) => getCyberEventById(eventId))
    );

    return NextResponse.json({
      success: true,
      data: {
        alert,
        user,
        relatedTransactions: relatedTransactions.filter((t) => t !== null),
        relatedCyberEvents: relatedCyberEvents.filter((e) => e !== null),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching alert details:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to load alert details',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
