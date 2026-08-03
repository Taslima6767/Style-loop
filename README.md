# StyleLoop — AI Wardrobe Stylist & Secondhand Match Engine

A Gen-Z fashion prototype that catalogs a student's real closet from photos,
generates outfit combinations, and finds secondhand matches for trends —
instead of pushing new purchases. Implements the full
[build spec](./styleloop-build-spec.md).

**Theme:** light — white / soft pink / soft yellow, with a clothing-tag
motif (`.garment-tag` chips) used throughout.

---

## How it works

- **Frontend:** React + Vite + Tailwind (`src/`)
- **Backend:** the same handlers run two ways —
  - `api/*.js` — deployed by Vercel automatically as serverless functions
  - `server.js` — a small Express server that mounts those same handlers
    locally, so `npm run dev` works without the Vercel CLI
- **Mock mode (default, `VITE_USE_MOCK=true`):** the app simulates Groq's
  vision/OCR/chat responses on the client (`src/lib/mockAI.js`) — works
  instantly with zero API key.
- **Real mode (`VITE_USE_MOCK=false` + `GROQ_API_KEY` set):** photos are
  sent as base64 to `/api/*`, which call Groq's vision model
  (`qwen/qwen3.6-27b` by default — Groq's multimodal lineup changes often,
  verify at console.groq.com/docs/vision) for real garment/tag/trend
  reading, and the reasoning model for outfit generation and chat.

Every upload flow (Closet tab, Trend Decoder tab) also has **"Generate a
test case"** buttons that draw a real PNG on an in-browser canvas — so you
can test the whole pipeline, including real vision calls, without needing
your own photos.

### Optional Snowflake demo

For a presentation-friendly demo, this app includes an opt-in Snowflake
preview panel that can be shown in the frontend without changing the normal
local run path. The recommended Snowflake service for this use case is
**Snowflake Cortex AI**, because it is a good fit for natural-language
fashion insights such as capsule summaries, style trends, and wardrobe
explanations.

To display that demo in the UI, add this to your `.env` file:

```bash
VITE_SHOW_SNOWFLAKE_DEMO=true
```

If you want to explore Snowflake prompts locally before wiring a real backend
call, you can also use the **COCO CLI** for prompt/preview testing, but it is
not required for this project and does not affect the default local
development flow.

---

## Run locally

Requires Node.js 18+.

```bash
npm install
npm run dev
```

This starts **both** the Vite frontend (`http://localhost:5173`) and the
local API server (`http://localhost:5174`) together, with `/api/*`
requests proxied automatically. Open `http://localhost:5173`.

No `.env` file is required — mock mode is on by default and needs nothing.

To test real Groq calls locally:

1. Copy `.env.example` to `.env`
2. Get a free key: https://console.groq.com/keys
3. Set `GROQ_API_KEY=...` and `VITE_USE_MOCK=false` in `.env`
4. Restart `npm run dev`

---

## Deploy to Vercel

1. Push this folder to a GitHub/GitLab/Bitbucket repo.
2. Go to https://vercel.com/new and import that repo.
3. Framework preset: **Vite** (auto-detected via `vercel.json`).
   - Build command: `npm run build`
   - Output directory: `dist`
4. *(Optional — only for real Groq calls instead of the mock demo)* Under
   **Project Settings → Environment Variables**, add:
   - `GROQ_API_KEY`
   - `VITE_USE_MOCK` = `false`
   - `GROQ_MODEL` / `GROQ_VISION_MODEL` (optional — sensible defaults are
     already set in `api/_groq.js`)
5. Click **Deploy**. Vercel builds the frontend and deploys everything in
   `/api` as serverless functions on the same domain automatically.
6. Every push to your main branch redeploys; pull requests get preview URLs.

Or via CLI:

```bash
npm install -g vercel
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```

The app works on first deploy with **no environment variables set at
all** — it just runs in mock mode.
