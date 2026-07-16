/**
 * Users API Route
 * GET /api/users - List all users with their risk scores
 */

import { NextResponse } from 'next/server';
import { loadUsers, loadRiskScores } from '@/lib/data-loader';

export async function GET() {
  try {
    const [users, riskScores] = await Promise.all([
      loadUsers(),
      loadRiskScores(),
    ]);

    // Enrich users with risk scores
    const enrichedUsers = users.map((user) => {
      const userRiskScores = riskScores.filter((rs) => rs.userId === user.id);
      const latestRiskScore = userRiskScores.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )[0];

      return {
        ...user,
        currentRiskScore: latestRiskScore?.totalScore || 0,
        riskLevel: latestRiskScore?.riskLevel || 'safe',
      };
    });

    return NextResponse.json({
      success: true,
      data: enrichedUsers,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to load users',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
