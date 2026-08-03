import { callGroqVision, VISION_MODEL } from "./_groq.js";

const UNREADABLE = "unreadable — please confirm manually";
const UNREADABLE_RECORD = { brand: UNREADABLE, size: UNREADABLE, material: UNREADABLE, confidence: "low" };

const OCR_INSTRUCTIONS =
  "Read this clothing tag/label photo. Extract brand, size, and material composition exactly as printed. " +
  "If any field is blurry, folded, glare-obscured, or you are not confident, set that field to the exact " +
  `string "${UNREADABLE}" instead of guessing. Respond ONLY with JSON, no other text: ` +
  `{"brand":string,"size":string,"material":string,"confidence":"high|low"}.`;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const { imageDataUrl, simulateBlurry = false } = req.body || {};

    // Demo/testing shortcut: force the low-confidence path without a real
    // blurry photo, so the "unreadable" UI is easy to exercise on demand.
    if (simulateBlurry || !imageDataUrl) {
      return res.status(200).json(UNREADABLE_RECORD);
    }

    const content = await callGroqVision({
      model: VISION_MODEL,
      imageDataUrl,
      instructions: OCR_INSTRUCTIONS,
      jsonOnly: true
    });

    let parsed;
    try {
      parsed = JSON.parse(content.replace(/```json|```/g, "").trim());
    } catch {
      parsed = UNREADABLE_RECORD;
    }
    res.status(200).json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
