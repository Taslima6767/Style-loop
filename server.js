// Local development server. Vercel auto-hosts everything in /api/ as
// serverless functions on deploy — this file exists purely so the exact
// same handlers also run locally with plain `npm run dev`, since Vite's
// dev server has no idea /api/ exists on its own.
import "dotenv/config";
import express from "express";

import analyzePhoto from "./api/analyze-photo.js";
import ocr from "./api/ocr.js";
import outfit from "./api/outfit.js";
import trend from "./api/trend.js";
import chat from "./api/chat.js";

const app = express();
// Photos arrive as base64 data URLs, which are bigger than JSON's default
// 100kb body limit — raise it.
app.use(express.json({ limit: "15mb" }));

app.post("/api/analyze-photo", analyzePhoto);
app.post("/api/ocr", ocr);
app.post("/api/outfit", outfit);
app.post("/api/trend", trend);
app.post("/api/chat", chat);

const PORT = process.env.API_PORT || 5174;
app.listen(PORT, () => {
  console.log(`StyleLoop API server running on http://localhost:${PORT}`);
});
