/**
 * Threat Correlations API Route
 * GET /api/correlations - Get threat correlations for all users
 */

import { NextResponse } from 'next/server';
import { generateCorrelationSummary } from '@/lib/threat-correlation-engine';

export async function GET() {
  try {
    const summary = await generateCorrelationSummary();

    return NextResponse.json({
      success: true,
      data: summary,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error generating correlations:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate threat correlations',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
