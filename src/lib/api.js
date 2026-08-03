import * as mock from "./mockAI.js";
import { fileToDataUrl } from "./toBase64.js";

// Set VITE_USE_MOCK=false in your Vercel project env vars once GROQ_API_KEY
// is configured server-side, to route through the real /api/* functions
// instead of the local mock engine. Defaults to mock so the prototype
// works instantly with zero setup.
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

async function callApi(path, body) {
  const res = await fetch(`/api/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`API ${path} failed: ${res.status}`);
  return res.json();
}

// Every export below has the same shape whether it's served by the mock
// engine or the real Groq-backed serverless function, so components never
// need to know which one answered.

export async function analyzeGarmentPhoto(file) {
  if (USE_MOCK) return mock.analyzeGarmentPhoto(file);
  try {
    const imageDataUrl = await fileToDataUrl(file);
    return await callApi("analyze-photo", { fileName: file?.name, imageDataUrl });
  } catch {
    return mock.analyzeGarmentPhoto(file);
  }
}

export async function ocrTagPhoto(file, opts) {
  if (USE_MOCK) return mock.ocrTagPhoto(file, opts);
  try {
    const imageDataUrl = await fileToDataUrl(file);
    return await callApi("ocr", { fileName: file?.name, imageDataUrl, ...opts });
  } catch {
    return mock.ocrTagPhoto(file, opts);
  }
}

export const mergeRecord = mock.mergeRecord;

export async function generateOutfit(wardrobe, params) {
  if (USE_MOCK) return mock.generateOutfit(wardrobe, params);
  try {
    return await callApi("outfit", { wardrobe, ...params });
  } catch {
    return mock.generateOutfit(wardrobe, params);
  }
}

export async function decodeTrend(fileOrText, wardrobe) {
  if (USE_MOCK) return mock.decodeTrend(fileOrText, wardrobe);
  try {
    const isFile = typeof fileOrText !== "string";
    const text = isFile ? fileOrText?.name : fileOrText;
    const imageDataUrl = isFile ? await fileToDataUrl(fileOrText) : null;
    return await callApi("trend", { text, imageDataUrl, wardrobe });
  } catch {
    return mock.decodeTrend(fileOrText, wardrobe);
  }
}

export function matchSecondhand(query, secondhand) {
  return mock.matchSecondhand(query, secondhand);
}

export function suggestDeclutter(wardrobe) {
  return mock.suggestDeclutter(wardrobe);
}

export async function askStylistBot(question, wardrobe) {
  if (USE_MOCK) return mock.askStylistBot(question, wardrobe);
  try {
    const r = await callApi("chat", { question, wardrobe });
    return r.answer;
  } catch {
    return mock.askStylistBot(question, wardrobe);
  }
}
