/**
 * Cyber Events API Route
 * GET /api/cyber-events - List all cyber security events
 */

import { NextResponse } from 'next/server';
import { loadCyberEvents } from '@/lib/data-loader';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const resolved = searchParams.get('resolved');
    const severity = searchParams.get('severity');

    let events = await loadCyberEvents();

    // Filter by user ID
    if (userId) {
      events = events.filter((e) => e.userId === userId);
    }

    // Filter by resolved status
    if (resolved === 'false') {
      events = events.filter((e) => e.resolved === false);
    }

    // Filter by severity
    if (severity) {
      events = events.filter((e) => e.severity === severity);
    }

    // Sort by timestamp (newest first)
    events.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return NextResponse.json({
      success: true,
      data: events,
      count: events.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching cyber events:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to load cyber events',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
