import { callGroq, callGroqVision, safeJsonParse, REASONING_MODEL, VISION_MODEL } from "./_groq.js";

const FALLBACK = { type: "top", color: "unknown", pattern: "solid", styleCategory: "casual" };

const VISION_INSTRUCTIONS =
  'Look at this clothing photo and identify its attributes. Respond ONLY with JSON, no other text: ' +
  '{"type":"top|bottom|dress|outerwear|shoes","color":string,"pattern":string,"styleCategory":"casual|formal|streetwear|Y2K/streetwear|going-out"}.';

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const { fileName = "", imageDataUrl } = req.body || {};

    let content;
    let source;
    if (imageDataUrl) {
      // Real vision path: the browser sent actual photo bytes as a base64
      // data URL, so we can genuinely look at the garment.
      content = await callGroqVision({
        model: VISION_MODEL,
        imageDataUrl,
        instructions: VISION_INSTRUCTIONS,
        jsonOnly: true
      });
      source = `groq-vision:${VISION_MODEL}`;
    } else {
      // Fallback: no image bytes provided, reason from the filename only.
      content = await callGroq({
        model: REASONING_MODEL,
        jsonOnly: true,
        messages: [
          {
            role: "system",
            content:
              'You analyze a clothing photo filename/context and guess garment attributes. Respond ONLY with JSON: {"type":"top|bottom|dress|outerwear|shoes","color":string,"pattern":string,"styleCategory":string}.'
          },
          { role: "user", content: `Photo filename: ${fileName}` }
        ]
      });
      source = `groq-text-fallback:${REASONING_MODEL}`;
    }

    const parsed = safeJsonParse(content, FALLBACK);
    res.status(200).json({ ...parsed, source });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
