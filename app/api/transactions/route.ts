/**
 * Transactions API Route
 * GET /api/transactions - List all transactions with filtering
 */

import { NextResponse } from 'next/server';
import { loadTransactions } from '@/lib/data-loader';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const flagged = searchParams.get('flagged');

    let transactions = await loadTransactions();

    // Filter by user ID
    if (userId) {
      transactions = transactions.filter((t) => t.userId === userId);
    }

    // Filter by flagged status
    if (flagged === 'true') {
      transactions = transactions.filter((t) => t.flagged === true);
    }

    // Sort by timestamp (newest first)
    transactions.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return NextResponse.json({
      success: true,
      data: transactions,
      count: transactions.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to load transactions',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
