// ============================================================
//  Gemini (Google AI Studio) wrapper
//  - Centralises the API key check, model choice and JSON parsing.
//  - Every caller can rely on a clean { ok, data } result and fall
//    back to the local heuristic engine when Gemini is unavailable.
// ============================================================

import { GoogleGenAI } from "@google/genai";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export function hasGemini(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
}

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  return client;
}

/** Pull the first balanced JSON object/array out of a model response. */
function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const firstObj = text.indexOf("{");
  const firstArr = text.indexOf("[");
  const start =
    firstArr === -1 ? firstObj : firstObj === -1 ? firstArr : Math.min(firstObj, firstArr);
  if (start === -1) return text.trim();
  const open = text[start];
  const close = open === "{" ? "}" : "]";
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === open) depth++;
    else if (text[i] === close) {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return text.slice(start).trim();
}

interface GenResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

/**
 * Ask Gemini for a JSON answer and parse it.
 * Returns ok:false (rather than throwing) so route handlers can
 * cleanly fall back to the heuristic engine.
 */
export async function generateJSON<T>(
  prompt: string,
  systemInstruction: string,
  temperature = 0.5
): Promise<GenResult<T>> {
  if (!hasGemini()) return { ok: false, error: "no_api_key" };

  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        temperature,
        responseMimeType: "application/json",
      },
    });

    const text = response.text ?? "";
    if (!text) return { ok: false, error: "empty_response" };

    const data = JSON.parse(extractJson(text)) as T;
    return { ok: true, data };
  } catch (err) {
    console.error("[gemini] generateJSON failed:", err);
    return { ok: false, error: err instanceof Error ? err.message : "unknown" };
  }
}

/** Plain-text generation for the conversational assistant. */
export async function generateText(
  prompt: string,
  systemInstruction: string,
  temperature = 0.6
): Promise<GenResult<string>> {
  if (!hasGemini()) return { ok: false, error: "no_api_key" };
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { systemInstruction, temperature },
    });
    const text = response.text ?? "";
    if (!text) return { ok: false, error: "empty_response" };
    return { ok: true, data: text };
  } catch (err) {
    console.error("[gemini] generateText failed:", err);
    return { ok: false, error: err instanceof Error ? err.message : "unknown" };
  }
}
