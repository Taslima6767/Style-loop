import { callGroq, safeJsonParse, REASONING_MODEL } from "./_groq.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const { wardrobe = [], occasion, weather, mood } = req.body || {};
    const content = await callGroq({
      model: REASONING_MODEL,
      jsonOnly: true,
      messages: [
        {
          role: "system",
          content:
            "You are a wardrobe stylist. You may ONLY reference itemIds that appear in the provided wardrobe JSON — never invent an item. Respond ONLY with JSON: {\"itemIds\":[string], \"note\": string}."
        },
        {
          role: "user",
          content: `Wardrobe: ${JSON.stringify(wardrobe)}\nOccasion: ${occasion}\nWeather: ${weather}\nMood: ${mood}`
        }
      ]
    });
    const parsed = safeJsonParse(content, { itemIds: [], note: "" });
    const items = wardrobe.filter((w) => parsed.itemIds?.includes(w.itemId));
    res.status(200).json({ occasion, weather, mood, items, note: parsed.note });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
