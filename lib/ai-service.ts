/**
 * AI Service - Handles all AI operations
 * Integrates with configured LLM providers
 */

export interface AIConfig {
  apiKey: string;
  provider: string;
  model: string;
}

export class AIService {
  private apiKey: string;
  private provider: string;
  private model: string;

  constructor() {
    this.apiKey = typeof window !== "undefined" ? localStorage.getItem("ai_api_key") || "" : "";
    this.provider = typeof window !== "undefined" ? localStorage.getItem("ai_provider") || "openai" : "openai";
    this.model = typeof window !== "undefined" ? localStorage.getItem("ai_model") || "gpt-4" : "gpt-4";
  }

  /**
   * Check if AI is configured (checks both localStorage and can verify server-side config)
   */
  isConfigured(): boolean {
    // If API key is in localStorage, it's configured
    if (this.apiKey) return true;
    // Otherwise, assume it might be configured server-side via env vars
    // Client will make requests to /api routes which will use GEMINI_API_KEY from env
    return true;
  }

  /**
   * Summarize threat alert
   */
  async summarizeAlert(alertTitle: string, alertDetails: string): Promise<string> {
    if (!this.isConfigured()) {
      return "AI not configured. Please set up API key in Settings.";
    }

    try {
      const response = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: this.apiKey,
          provider: this.provider,
          model: this.model,
          title: alertTitle,
          details: alertDetails,
        }),
      });

      const data = await response.json();
      return data.summary || "Unable to generate summary";
    } catch (error) {
      console.error("AI Summarization error:", error);
      return "Error generating summary";
    }
  }

  /**
   * Explain alert
   */
  async explainAlert(
    alertTitle: string,
    severity: string,
    threatScore: number,
    shap: Array<{ label: string; percentage: number }>
  ): Promise<string> {
    if (!this.isConfigured()) {
      return "AI not configured. Please set up API key in Settings.";
    }

    try {
      const response = await fetch("/api/ai/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: this.apiKey,
          provider: this.provider,
          model: this.model,
          title: alertTitle,
          severity,
          threatScore,
          shap,
        }),
      });

      const data = await response.json();
      return data.explanation || "Unable to generate explanation";
    } catch (error) {
      console.error("AI Explanation error:", error);
      return "Error generating explanation";
    }
  }

  /**
   * Analyze transaction for fraud risk
   */
  async analyzeTransaction(
    amount: string,
    beneficiary: string,
    account: string,
    type: string
  ): Promise<{ riskLevel: string; analysis: string }> {
    if (!this.isConfigured()) {
      return {
        riskLevel: "UNKNOWN",
        analysis: "AI not configured",
      };
    }

    try {
      const response = await fetch("/api/ai/analyze-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: this.apiKey,
          provider: this.provider,
          model: this.model,
          amount,
          beneficiary,
          account,
          type,
        }),
      });

      const data = await response.json();
      return {
        riskLevel: data.riskLevel || "MEDIUM",
        analysis: data.analysis || "Analysis unavailable",
      };
    } catch (error) {
      console.error("Transaction analysis error:", error);
      return { riskLevel: "ERROR", analysis: "Error analyzing transaction" };
    }
  }

  /**
   * Generate automation rule
   */
  async generateAutomationRule(threatPattern: string): Promise<string> {
    if (!this.isConfigured()) {
      return "AI not configured. Configure API key to generate automation rules.";
    }

    try {
      const response = await fetch("/api/ai/automation-rule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: this.apiKey,
          provider: this.provider,
          model: this.model,
          pattern: threatPattern,
        }),
      });

      const data = await response.json();
      return data.rule || "Unable to generate automation rule";
    } catch (error) {
      console.error("Automation rule generation error:", error);
      return "Error generating automation rule";
    }
  }

  /**
   * Analyze fraud pattern
   */
  async analyzeFraudPattern(title: string, description: string, incidents: number): Promise<string> {
    if (!this.isConfigured()) {
      return "AI not configured. Please set up API key in Settings.";
    }

    try {
      const response = await fetch("/api/ai/fraud-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: this.apiKey,
          provider: this.provider,
          model: this.model,
          title,
          description,
          incidents,
        }),
      });

      const data = await response.json();
      return data.analysis || "Unable to analyze fraud pattern";
    } catch (error) {
      console.error("Fraud pattern analysis error:", error);
      return "Error analyzing fraud pattern";
    }
  }
}

// Singleton instance
export const aiService = new AIService();
