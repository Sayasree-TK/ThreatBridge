/**
 * Gemini Health Check API Route
 * GET /api/health/gemini
 */

import { validateGeminiConnection } from "@/lib/gemini-ai";

export interface GeminiHealthResponse {
  connected: boolean;
  model: string;
  requestsProcessed: number;
  avgResponseTime: number;
  lastAnalysisTime?: string;
  systemHealth: "healthy" | "degraded" | "error";
  confidenceAverage: number;
  timestamp: string;
  error?: string;
}

// In-memory metrics (would be in database in production)
const metricsCache = {
  requestsProcessed: 0,
  avgResponseTime: 0,
  lastAnalysisTime: new Date().toISOString(),
  confidenceAverage: 0.85,
};

export async function GET(): Promise<Response> {
  try {
    const geminiStatus = await validateGeminiConnection();

    const response: GeminiHealthResponse = {
      connected: geminiStatus.connected,
      model: geminiStatus.model,
      requestsProcessed: metricsCache.requestsProcessed,
      avgResponseTime: metricsCache.avgResponseTime,
      lastAnalysisTime: metricsCache.lastAnalysisTime,
      systemHealth: geminiStatus.connected ? "healthy" : "error",
      confidenceAverage: metricsCache.confidenceAverage,
      timestamp: new Date().toISOString(),
    };

    if (!geminiStatus.connected) {
      response.error = geminiStatus.error;
    }

    return Response.json(response, {
      status: geminiStatus.connected ? 200 : 503,
    });
  } catch (error) {
    console.error("Gemini health check error:", error);
    return Response.json(
      {
        connected: false,
        model: "gemini-2.5-pro",
        requestsProcessed: 0,
        avgResponseTime: 0,
        systemHealth: "error",
        confidenceAverage: 0,
        timestamp: new Date().toISOString(),
        error: String(error),
      } as GeminiHealthResponse,
      { status: 500 }
    );
  }
}
