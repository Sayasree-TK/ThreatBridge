/**
 * User Details API Route
 * GET /api/users/[id] - Get user details with full context
 */

import { NextResponse } from 'next/server';
import {
  getUserById,
  getTransactionsByUserId,
  getDevicesByUserId,
  getCyberEventsByUserId,
  getAlertsByUserId,
  getRiskScoreByUserId,
} from '@/lib/data-loader';

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const userId = params.id;

    const [user, transactions, devices, cyberEvents, alerts, riskScore] =
      await Promise.all([
        getUserById(userId),
        getTransactionsByUserId(userId),
        getDevicesByUserId(userId),
        getCyberEventsByUserId(userId),
        getAlertsByUserId(userId),
        getRiskScoreByUserId(userId),
      ]);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'User not found',
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        user,
        transactions,
        devices,
        cyberEvents,
        alerts,
        riskScore,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching user details:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to load user details',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
