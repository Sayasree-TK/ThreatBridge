/**
 * User Risk Score API Route
 * GET /api/users/[id]/risk - Get dynamic risk score for user
 */

import { NextResponse } from 'next/server';
import { calculateUserRiskScore } from '@/lib/risk-scoring-service';

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const userId = params.id;
    const riskScore = await calculateUserRiskScore(userId);

    if (!riskScore) {
      return NextResponse.json(
        {
          success: false,
          error: 'User not found or unable to calculate risk',
          timestamp: new Date().toISOString(),
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: riskScore,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error calculating risk score:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to calculate risk score',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
