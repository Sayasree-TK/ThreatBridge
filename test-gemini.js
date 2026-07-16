/**
 * Direct Gemini API Test
 */

const { GoogleGenerativeAI } = require("@google/generative-ai");

const API_KEY = process.env.GEMINI_API_KEY || "";
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

async function testGemini() {
  console.log("🧪 Testing Gemini API Connection...\n");
  console.log(`API Key: ${API_KEY.substring(0, 15)}...`);
  console.log(`Model: ${MODEL}\n`);

  try {
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: MODEL });

    console.log("📡 Sending test request...");
    const result = await model.generateContent("Say 'Hello from ThreatBridge!' if you are working.");

    const response = await result.response;
    const text = response.text();

    console.log("\n✅ SUCCESS!");
    console.log("📨 Response:", text);
    console.log("\n🎉 Gemini API is working correctly!");
    
  } catch (error) {
    console.log("\n❌ ERROR!");
    console.log("Error Type:", error.constructor.name);
    console.log("Error Message:", error.message);
    
    if (error.message.includes("429")) {
      console.log("\n⚠️  Quota Issue Detected");
      console.log("This API key has exceeded its quota limits.");
      console.log("\nSolutions:");
      console.log("1. Wait for quota to reset (resets daily)");
      console.log("2. Use a different API key");
      console.log("3. Upgrade to paid plan");
    } else if (error.message.includes("400")) {
      console.log("\n⚠️  Invalid API Key");
      console.log("The API key format may be incorrect.");
      console.log("Please verify the key at: https://aistudio.google.com/app/apikey");
    }
  }
}

testGemini();
