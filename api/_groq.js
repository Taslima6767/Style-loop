// Shared helper for calling Groq's OpenAI-compatible chat completions
// endpoint from Vercel serverless functions.
const GROQ_ENDPOINT =
  process.env.GROQ_ENDPOINT || "https://api.groq.com/openai/v1/chat/completions";

async function requestGroq(body) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set");
  }

  const res = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Groq API error ${res.status}: ${text}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

/** Text-only reasoning call (existing behavior). */
export async function callGroq({ model, messages, jsonOnly = false }) {
  return requestGroq({
    model,
    messages,
    temperature: 0.4,
    ...(jsonOnly ? { response_format: { type: "json_object" } } : {})
  });
}

/**
 * Real vision call. `imageDataUrl` is a base64 data URL
 * ("data:image/jpeg;base64,...") coming straight from the browser's
 * FileReader — Groq's OpenAI-compatible endpoint accepts data URLs
 * directly in an `image_url` content block, no separate upload step.
 */
export async function callGroqVision({ model, imageDataUrl, instructions, jsonOnly = false }) {
  return requestGroq({
    model,
    temperature: 0.3,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: instructions },
          { type: "image_url", image_url: { url: imageDataUrl } }
        ]
      }
    ],
    ...(jsonOnly ? { response_format: { type: "json_object" } } : {})
  });
}

export function safeJsonParse(text, fallback) {
  try {
    return JSON.parse(text.replace(/```json|```/g, "").trim());
  } catch {
    return fallback;
  }
}

export const REASONING_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
// qwen/qwen3.6-27b is Groq's current production vision-capable model
// (Llama 4 Scout was deprecated). Groq's multimodal lineup changes
// often — verify at console.groq.com/docs/vision or via
// GET https://api.groq.com/openai/v1/models before depending on this
// long-term, and swap it here / in your env vars if it moves again.
export const VISION_MODEL = process.env.GROQ_VISION_MODEL || "qwen/qwen3.6-27b";
