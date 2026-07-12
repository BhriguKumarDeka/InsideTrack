import { ChatGroq } from "@langchain/groq";

if (!process.env.GROQ_API_KEY && !process.env.OPENROUTER_API_KEY) {
  console.warn("Warning: Neither GROQ_API_KEY nor OPENROUTER_API_KEY is defined in the environment.");
}

export const model = new ChatGroq({
  model: "llama-3.3-70b-versatile",
  apiKey: process.env.GROQ_API_KEY || "DUMMY_KEY_FOR_BUILD_OR_DEV",
  temperature: 0.1, // low temperature for consistent analysis and JSON formatting
});

/**
 * Fallback direct HTTP query to OpenRouter using standard fetch
 */
async function callOpenRouter(promptText) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is missing.");
  }

  console.log("[LLM Fallback] Routing request to OpenRouter...");

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "InsideTrack AI"
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.3-70b-instruct",
      messages: [{ role: "user", content: promptText }],
      temperature: 0.1
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter HTTP ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("OpenRouter returned an empty chat completion.");
  }
  return content.toString().trim();
}

/**
 * Helper function that retries a function call with exponential backoff
 * to handle rate limits (429 errors).
 */
async function callWithRetry(fn, retries = 3, initialDelay = 2000) {
  let delay = initialDelay;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      const errorMsg = error.message?.toLowerCase() || "";
      const isRateLimit = errorMsg.includes("429") || errorMsg.includes("rate") || errorMsg.includes("limit");
      
      if (isRateLimit && i < retries - 1) {
        console.warn(`[LLM Rate Limit] HTTP 429 hit. Retrying in ${delay}ms (Attempt ${i + 1}/${retries})...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // exponential backoff
      } else if (i < retries - 1) {
        console.warn(`[LLM Error] Intermittent failure. Retrying in ${delay}ms (Attempt ${i + 1}/${retries})... Error: ${error.message}`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 1.5;
      } else {
        throw error;
      }
    }
  }
}

/**
 * Call LLM model (Groq with OpenRouter fallback) and parse JSON output safely.
 */
export async function callGeminiJSON(promptText) {
  const runModel = async () => {
    // Try Groq first if key is present
    if (process.env.GROQ_API_KEY) {
      try {
        const response = await model.invoke(promptText);
        return response.content.toString().trim();
      } catch (groqError) {
        console.warn(`[Groq Failed] Error: ${groqError.message}`);
        // Fall back to OpenRouter if key is present
        if (process.env.OPENROUTER_API_KEY) {
          return await callOpenRouter(promptText);
        }
        throw groqError;
      }
    } else if (process.env.OPENROUTER_API_KEY) {
      // If Groq is missing but OpenRouter is present, use OpenRouter directly
      return await callOpenRouter(promptText);
    } else {
      throw new Error("No active LLM credentials configured. Set GROQ_API_KEY or OPENROUTER_API_KEY.");
    }
  };

  try {
    const content = await callWithRetry(runModel);
    
    // Clean up markdown block styling if LLM outputted them despite instructions
    let cleanJson = content;
    if (cleanJson.startsWith("```json")) {
      cleanJson = cleanJson.substring(7);
    }
    if (cleanJson.endsWith("```")) {
      cleanJson = cleanJson.substring(0, cleanJson.length - 3);
    }
    cleanJson = cleanJson.trim();

    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("All LLM providers failed or returned bad JSON:", error);
    throw new Error(`AI generation failed: ${error.message}`);
  }
}
