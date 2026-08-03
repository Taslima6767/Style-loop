import { callGroq, callGroqVision, safeJsonParse, REASONING_MODEL, VISION_MODEL } from "./_groq.js";

const FALLBACK = { pieces: [], palette: [], silhouette: "", ownedItemIds: [], missing: [], verdict: "" };

const JSON_SHAPE =
  '{"pieces":[string], "palette":[string], "silhouette": string, "ownedItemIds":[string], "missing":[string], "verdict": string}';

function normalizeList(value) {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim());
  }
  if (typeof value === "string") {
    return value
      .split(/[,;]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const { text = "", imageDataUrl, wardrobe = [] } = req.body || {};

    let content;
    if (imageDataUrl) {
      content = await callGroqVision({
        model: VISION_MODEL,
        imageDataUrl,
        instructions:
          "Look at this fashion trend/inspo photo. Break it down into key pieces, color palette, and " +
          "silhouette. Then compare honestly against this wardrobe JSON: " +
          `${JSON.stringify(wardrobe)}. For each wardrobe item that matches a key piece, include its ` +
          `itemId in ownedItemIds. Respond ONLY with JSON, no other text: ${JSON_SHAPE}.`,
        jsonOnly: true
      });
    } else {
      content = await callGroq({
        model: REASONING_MODEL,
        jsonOnly: true,
        messages: [
          {
            role: "system",
            content:
              "You break a fashion trend/inspo photo (given as text context) into key pieces, palette, and " +
              `silhouette, then compare honestly against the user's real wardrobe JSON. Respond ONLY with JSON: ${JSON_SHAPE}.`
          },
          { role: "user", content: `Trend context: ${text}\nWardrobe: ${JSON.stringify(wardrobe)}` }
        ]
      });
    }

    const parsed = safeJsonParse(content, FALLBACK);
    const ownedItemIds = normalizeList(parsed.ownedItemIds);
    const pieces = normalizeList(parsed.pieces);
    const palette = normalizeList(parsed.palette);
    const missing = normalizeList(parsed.missing);
    const owned = wardrobe.filter((w) => ownedItemIds.includes(w.itemId));

    res.status(200).json({ ...parsed, ownedItemIds, pieces, palette, missing, owned });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
