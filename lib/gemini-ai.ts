/**
 * Gemini AI Service - Production-grade Google Gemini integration
 * Handles all AI analysis, explanations, and recommendations
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || "";
const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.5-pro";

let client: GoogleGenerativeAI | null = null;
let model: any = null;

function getModel() {
  if (!model && API_KEY) {
    client = new GoogleGenerativeAI(API_KEY);
    model = client.getGenerativeModel({ model: MODEL_NAME });
  }
  return model;
}

export interface GeminiAnalysisResult {
  summary: string;
  explanation: string;
  recommendation: string;
  suggestedAction: "monitor" | "verify" | "freeze" | "escalate";
  confidence: number;
}

/**
 * Analyze an alert with Gemini AI
 */
export async function analyzeAlert(
  alertTitle: string,
  severity: string,
  riskScore: number,
  triggeredRules: string[],
  context: any
): Promise<GeminiAnalysisResult> {
  try {
    const m = getModel();
    if (!m) {
      throw new Error("Gemini model not initialized");
    }

    const prompt = `
You are a cybersecurity and fraud detection expert for a banking system called ThreatBridge AI.

Analyze this security alert:
- Title: ${alertTitle}
- Severity: ${severity}
- Risk Score: ${riskScore}/100
- Triggered Rules: ${triggeredRules.join(", ")}
- Additional Context: ${JSON.stringify(context, null, 2)}

Provide your analysis in this exact JSON format:
{
  "summary": "Brief 1-2 sentence summary of the alert",
  "explanation": "Detailed explanation of why this alert was triggered and what it means",
  "recommendation": "Specific recommendation for SOC analyst",
  "suggestedAction": "One of: monitor, verify, freeze, escalate",
  "confidence": A number between 0 and 1 representing your confidence in this analysis
}

Ensure the response is valid JSON only, no markdown or additional text.
`;

    const result = await m.generateContent(prompt);
    const responseText = result.response.text();

    // Parse JSON response
    const analysis = JSON.parse(responseText);

    return {
      summary: analysis.summary,
      explanation: analysis.explanation,
      recommendation: analysis.recommendation,
      suggestedAction: analysis.suggestedAction,
      confidence: analysis.confidence,
    };
  } catch (error) {
    console.error("Gemini AI analysis error:", error);
    throw new Error(`Failed to analyze alert with Gemini: ${error}`);
  }
}

/**
 * Explain a risk score to the SOC analyst
 */
export async function explainRiskScore(
  accountId: string,
  riskScore: number,
  breakdown: Record<string, number>,
  triggeredRules: string[],
  recentTransactions: any[]
): Promise<string> {
  try {
    const m = getModel();
    if (!m) {
      throw new Error("Gemini model not initialized");
    }

    const prompt = `
You are a cybersecurity expert analyzing account risk in a banking security system.

Explain this risk score in simple, actionable terms for a SOC analyst:
- Account ID: ${accountId}
- Total Risk Score: ${riskScore}/100
- Risk Breakdown:
  ${Object.entries(breakdown)
    .map(([key, value]) => `  - ${key}: ${value}/100`)
    .join("\n")}
- Triggered Rules: ${triggeredRules.join(", ")}
- Recent Transactions: ${JSON.stringify(recentTransactions.slice(0, 3), null, 2)}

Provide a clear, concise explanation that helps the analyst understand:
1. What the risk score means
2. Which factors are most concerning
3. What immediate actions to consider
4. Any patterns worth investigating

Keep it under 200 words.
`;

    const result = await m.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Gemini risk explanation error:", error);
    throw new Error(`Failed to explain risk score: ${error}`);
  }
}

/**
 * Generate investigation report
 */
export async function generateInvestigationReport(
  alertId: string,
  accountInfo: any,
  timeline: any[],
  detectedPatterns: string[]
): Promise<string> {
  try {
    const m = getModel();
    if (!m) {
      throw new Error("Gemini model not initialized");
    }

    const prompt = `
You are a professional financial fraud investigator preparing a report for the SOC team.

Generate an investigation report for this suspicious activity:
- Alert ID: ${alertId}
- Account Info: ${JSON.stringify(accountInfo, null, 2)}
- Activity Timeline: ${JSON.stringify(timeline, null, 2)}
- Detected Patterns: ${detectedPatterns.join(", ")}

Structure the report as:
1. INCIDENT SUMMARY
2. TIMELINE OF EVENTS
3. PATTERN ANALYSIS
4. RISK ASSESSMENT
5. RECOMMENDED ACTIONS
6. NEXT STEPS

Be professional, specific, and actionable. Reference timestamps and amounts.
`;

    const result = await m.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Gemini report generation error:", error);
    throw new Error(`Failed to generate investigation report: ${error}`);
  }
}

/**
 * Validate Gemini connection
 */
export async function validateGeminiConnection(): Promise<{
  connected: boolean;
  model: string;
  error?: string;
}> {
  try {
    const m = getModel();
    if (!m) {
      return {
        connected: false,
        model: MODEL_NAME,
        error: "Gemini API key not configured",
      };
    }

    // Make a simple test request
    const result = await m.generateContent(
      "Respond with 'OK' if you are online and working correctly."
    );

    const response = result.response.text();

    if (response.includes("OK")) {
      return {
        connected: true,
        model: MODEL_NAME,
      };
    }

    return {
      connected: false,
      model: MODEL_NAME,
      error: "Unexpected response from Gemini",
    };
  } catch (error) {
    return {
      connected: false,
      model: MODEL_NAME,
      error: String(error),
    };
  }
}

/**
 * Get system information
 */
export function getSystemInfo() {
  return {
    apiKey: API_KEY ? "✓ Configured" : "✗ Missing",
    model: MODEL_NAME,
    environment: process.env.NODE_ENV,
  };
}
