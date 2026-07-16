/**
 * Alert Analysis API Route
 * POST /api/alerts/[id]/analyze - Analyze alert with Gemini AI
 */

import { NextResponse } from 'next/server';
import { getAlertById } from '@/lib/data-loader';
import { analyzeAlert } from '@/lib/gemini-service';

export async function POST(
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

    // Analyze with Gemini
    const analysis = await analyzeAlert(
      alert.title,
      alert.severity,
      alert.riskScore,
      alert.triggeredRules,
      {
        accountNumber: alert.accountNumber,
        description: alert.description,
        relatedTransactions: alert.relatedTransactions.length,
        relatedCyberEvents: alert.relatedCyberEvents.length,
      }
    );

    return NextResponse.json({
      success: true,
      data: {
        alert,
        aiAnalysis: analysis,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error analyzing alert:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to analyze alert with AI',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
