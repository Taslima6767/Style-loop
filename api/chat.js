import { callGroq, REASONING_MODEL } from "./_groq.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const { question = "", wardrobe = [] } = req.body || {};
    const answer = await callGroq({
      model: REASONING_MODEL,
      messages: [
        {
          role: "system",
          content:
            "You are StyleLoop's stylist chatbot. Answer only using the items in the provided wardrobe JSON — cite specific itemIds. Never suggest an item that isn't in the list; if nothing fits, say so plainly."
        },
        { role: "user", content: `Wardrobe: ${JSON.stringify(wardrobe)}\nQuestion: ${question}` }
      ]
    });
    res.status(200).json({ answer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
