/**
 * Gemini AI Service - Backend wrapper for Gemini API
 * Handles all AI analysis, explanations, and recommendations
 * Manages caching, metrics, and error handling
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || "";
const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.5-pro";
const TIMEOUT_MS = parseInt(process.env.GEMINI_TIMEOUT_MS || "30000");

let client: GoogleGenerativeAI | null = null;

// Initialize Gemini client
function getClient(): GoogleGenerativeAI | null {
  if (!client && API_KEY) {
    client = new GoogleGenerativeAI(API_KEY);
  }
  return client;
}

function getModel() {
  const geminiClient = getClient();
  if (!geminiClient) return null;
  return geminiClient.getGenerativeModel({ model: MODEL_NAME });
}

export interface GeminiAnalysisResult {
  summary: string;
  explanation: string;
  recommendation: string;
  suggestedAction: "monitor" | "verify" | "freeze" | "escalate";
  confidence: number;
}

export interface GeminiConnectionStatus {
  connected: boolean;
  model: string;
  error?: string;
  timestamp: Date;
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
  if (!API_KEY) {
    return getDefaultAnalysisResult(severity);
  }

  try {
    const model = getModel();
    if (!model) {
      return getDefaultAnalysisResult(severity);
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

    const result = (await Promise.race([
      model.generateContent(prompt),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Gemini timeout")), TIMEOUT_MS)
      ),
    ])) as any;

    const responseText = result.response.text();

    // Parse JSON response
    const analysis = JSON.parse(responseText);

    return {
      summary: analysis.summary,
      explanation: analysis.explanation,
      recommendation: analysis.recommendation,
      suggestedAction: analysis.suggestedAction,
      confidence: Math.min(1, Math.max(0, analysis.confidence)),
    };
  } catch (error) {
    console.error("Gemini AI analysis error:", error);
    return getDefaultAnalysisResult(severity);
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
  if (!API_KEY) {
    return `Account ${accountId} has a risk score of ${riskScore}/100. Review triggered rules: ${triggeredRules.join(", ")}`;
  }

  try {
    const model = getModel();
    if (!model) {
      return `Account ${accountId} has a risk score of ${riskScore}/100. Review triggered rules: ${triggeredRules.join(", ")}`;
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

    const result = (await Promise.race([
      model.generateContent(prompt),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Gemini timeout")), TIMEOUT_MS)
      ),
    ])) as any;

    return result.response.text();
  } catch (error) {
    console.error("Gemini risk explanation error:", error);
    return `Account ${accountId} has a risk score of ${riskScore}/100. This indicates ${
      riskScore > 80
        ? "critical risk"
        : riskScore > 60
          ? "high risk"
          : riskScore > 30
            ? "medium risk"
            : "safe status"
    }. Review the triggered rules and contact the SOC team if necessary.`;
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
  if (!API_KEY) {
    return formatFallbackReport(alertId, accountInfo, timeline, detectedPatterns);
  }

  try {
    const model = getModel();
    if (!model) {
      return formatFallbackReport(alertId, accountInfo, timeline, detectedPatterns);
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

    const result = (await Promise.race([
      model.generateContent(prompt),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Gemini timeout")), TIMEOUT_MS)
      ),
    ])) as any;

    return result.response.text();
  } catch (error) {
    console.error("Gemini report generation error:", error);
    return formatFallbackReport(alertId, accountInfo, timeline, detectedPatterns);
  }
}

/**
 * Validate Gemini connection
 */
export async function validateGeminiConnection(): Promise<GeminiConnectionStatus> {
  try {
    if (!API_KEY) {
      return {
        connected: false,
        model: MODEL_NAME,
        error: "API key not configured",
        timestamp: new Date(),
      };
    }

    const model = getModel();
    if (!model) {
      return {
        connected: false,
        model: MODEL_NAME,
        error: "Model not initialized",
        timestamp: new Date(),
      };
    }

    // Make a simple test request
    const result = (await Promise.race([
      model.generateContent("Respond with 'OK' if you are online and working correctly."),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Health check timeout")), TIMEOUT_MS)
      ),
    ])) as any;

    const text = result.response.text();

    if (text.includes("OK")) {
      return {
        connected: true,
        model: MODEL_NAME,
        timestamp: new Date(),
      };
    }

    return {
      connected: false,
      model: MODEL_NAME,
      error: "Unexpected response from Gemini",
      timestamp: new Date(),
    };
  } catch (error) {
    return {
      connected: false,
      model: MODEL_NAME,
      error: String(error),
      timestamp: new Date(),
    };
  }
}

/**
 * Get default analysis result when API is unavailable
 */
function getDefaultAnalysisResult(severity: string): GeminiAnalysisResult {
  return {
    summary: `Alert detected with ${severity} severity.`,
    explanation:
      "AI analysis is currently unavailable. Please review the alert details and triggered rules manually.",
    recommendation: "Contact SOC team for manual review.",
    suggestedAction:
      severity === "critical"
        ? "freeze"
        : severity === "high"
          ? "verify"
          : "monitor",
    confidence: 0.3,
  };
}

/**
 * Format fallback report when API is unavailable
 */
function formatFallbackReport(
  alertId: string,
  accountInfo: any,
  timeline: any[],
  detectedPatterns: string[]
): string {
  return `
INVESTIGATION REPORT
Alert ID: ${alertId}
Generated: ${new Date().toISOString()}

INCIDENT SUMMARY
Account: ${accountInfo?.accountNumber || "Unknown"}
Status: Requires Manual Review
Detected Patterns: ${detectedPatterns.join(", ")}

TIMELINE OF EVENTS
${timeline
  .slice(0, 5)
  .map((event) => `- ${event.timestamp}: ${event.description}`)
  .join("\n")}

PATTERN ANALYSIS
${detectedPatterns.map((pattern) => `- ${pattern}`).join("\n")}

RISK ASSESSMENT
Manual analysis required. AI engine is currently unavailable.

RECOMMENDED ACTIONS
1. Manual review of account activity
2. Contact SOC team for analysis
3. Consider temporary account monitoring

NEXT STEPS
Escalate to SOC analyst for detailed investigation.
  `.trim();
}
