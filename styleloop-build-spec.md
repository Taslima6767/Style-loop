# StyleLoop — AI Wardrobe Stylist & Secondhand Match Engine — Build Spec

A Gen-Z fashion prototype that catalogs a student's real closet from
photos, generates outfit combinations, and finds secondhand matches for
trends they want — instead of pushing new purchases.

---

## Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **LLM / Vision (default):** **Groq API** — `GROQ_API_KEY`,
  `GROQ_MODEL=openai/gpt-oss-120b` for reasoning + a Groq
  vision-capable model (e.g. `meta-llama/llama-4-scout-instruct` or
  current Groq vision offering — confirm latest at
  console.groq.com/docs/models) for image understanding, via the
  OpenAI-compatible endpoint (`https://api.groq.com/openai/v1/chat/completions`)
- **OCR:** Tesseract.js (client-side) or Groq vision model — reads
  clothing tags (brand, size, material, care label) from uploaded photos
- **Image storage:** local/temp storage for prototype (S3-compatible
  bucket for a production build)
- **Secondhand data:** mock resale dataset (JSON) standing in for
  platforms like Depop/ThredUp/Facebook Marketplace for the demo

### Environment Setup

```env
GROQ_API_KEY=gsk_replace_with_your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
GROQ_VISION_MODEL=replace_with_current_groq_vision_model
GROQ_ENDPOINT=https://api.groq.com/openai/v1/chat/completions
```

Get a free key: https://console.groq.com/keys

---

## Upload Section — Photo Reading Pipeline (core requirement)

Every wardrobe item is added by photo. The pipeline must reliably read
both the **garment itself** and its **tag/label**, then merge both into
one structured item record.

**Step-by-step:**

1. **Capture/upload photo(s)** — front-of-garment photo (required) +
   optional close-up of the tag/label.
2. **Visual analysis (Groq vision model)** — identify garment type
   (top/bottom/dress/outerwear/shoes), color, pattern, approximate style
   category (casual, formal, streetwear, etc.).
3. **OCR pass on the tag photo** — extract brand, size, material
   composition, care instructions from the label image.
4. **Merge & structure** — combine visual analysis + OCR output into one
   record:
   ```json
   {
     "itemId": "ITEM-014",
     "type": "top",
     "color": "sage green",
     "pattern": "solid",
     "styleCategory": "casual",
     "brand": "Uniqlo",
     "size": "M",
     "material": "100% cotton",
     "condition": "good"
   }
   ```
5. **Low-confidence handling** — if OCR can't read the tag clearly (blur,
   glare, folded label), mark the field "unreadable — please confirm
   manually" rather than guessing a brand/size.
6. **User confirmation step** — show the extracted record for the
   student to confirm/edit before saving to their wardrobe — never
   auto-save unverified OCR output.

---

## Features

### 1. AI Wardrobe Catalog (from uploaded photos)
- [ ] Build a structured digital closet from uploaded item photos using
  the pipeline above.
- [ ] Tag each item with type, color, style category, brand, size,
  material, and last-worn date (if tracked).

### 2. Outfit Generator
- [ ] Generate outfit combinations from the student's actual cataloged
  wardrobe, filtered by occasion, weather, and mood.
- [ ] Every suggested outfit references the specific cataloged items used
  — never invents an item the student doesn't have.

### 3. Trend Decoder & "Is This My Style" Check
- [ ] Student uploads a trend/inspo photo.
- [ ] Groq vision model breaks it down: key pieces, silhouette, color
  palette.
- [ ] Compares the trend against the student's existing wardrobe and
  gives an honest fit assessment ("you already own 2 of these 3 pieces"
  vs. "this doesn't match your usual style — here's why").

### 4. Secondhand Match Engine
- [ ] For any trend piece or wishlist item the student doesn't own,
  search the mock secondhand dataset for matches.
- [ ] Rank matches by visual similarity, price, and condition.
- [ ] Show estimated savings + a simple sustainability note (e.g., "buying
  secondhand avoids ~X kg CO2 vs. buying new") — reuse of a value
  Gen-Z users are shown to prioritize.

### 5. Capsule & Declutter Suggestions
- [ ] Identify unworn/rarely-combined items in the cataloged wardrobe.
- [ ] Suggest a minimal capsule set that maximizes outfit combinations,
  and flag items to sell/donate (linking back to the secondhand engine
  as a place to list them).

### 6. Style Q&A Chatbot (Groq)
- [ ] Grounded in the student's actual cataloged wardrobe — answers like
  "what can I wear with my green top?" or "do I have anything for a
  festival?" pull from real cataloged items, not generic fashion advice.

---

## Sample Data — Wardrobe & Secondhand Listings

### Sample Student Wardrobe (Student: "Zoe, 20, college student")

| Item ID | Type | Color | Style | Brand | Size | Last Worn |
|---|---|---|---|---|---|---|
| ITEM-001 | Top | Sage green | Casual | Uniqlo | M | 2 weeks ago |
| ITEM-002 | Jeans | Light wash denim | Casual | Levi's | 28 | 5 days ago |
| ITEM-003 | Dress | Black | Going-out | Zara | S | 1 month ago |
| ITEM-004 | Sneakers | White | Casual | Converse | 7 | 3 days ago |
| ITEM-005 | Blazer | Beige | Formal | H&M | M | Never worn |
| ITEM-006 | Crop top | Baby blue | Y2K/streetwear | Brandy Melville | XS | 1 week ago |

### Sample Secondhand Listings (mock dataset)

| Listing ID | Item | Brand | Price | Condition | Platform (mock) |
|---|---|---|---|---|---|
| SH-101 | Cargo pants, khaki | Dickies | $18 | Good | ThriftLoop |
| SH-102 | Leather jacket, black | Vintage | $45 | Fair | ThriftLoop |
| SH-103 | Baby tee, graphic print | Vintage band tee | $12 | Good | ThriftLoop |
| SH-104 | Platform boots | Doc Martens | $60 | Excellent | ThriftLoop |
| SH-105 | Slip dress, satin | Vintage | $22 | Good | ThriftLoop |

---

## Demo Scenarios

1. **Upload with clean tag photo**
   Student uploads a photo of a Uniqlo top + a clear tag close-up. OCR
   correctly reads "Uniqlo, M, 100% cotton"; visual model tags it "sage
   green, casual top." Record is confirmed and saved in one step.

2. **Upload with blurry/unreadable tag**
   Student uploads a garment photo with a folded/blurry tag. OCR flags
   "brand unreadable — please confirm manually"; student types "H&M"
   manually; visual analysis (color, type) still populates automatically.

3. **Outfit generation for an occasion**
   Student asks "what should I wear to a casual coffee date this
   weekend?" — outfit generator combines ITEM-001 (top) + ITEM-002
   (jeans) + ITEM-004 (sneakers) from the actual cataloged wardrobe.

4. **Trend check against existing wardrobe**
   Student uploads a Y2K streetwear inspo photo. Trend Decoder identifies
   "crop top + cargo pants + platform shoes" and notes the student
   already owns ITEM-006 (crop top) but has no cargo pants or platforms
   — triggers the Secondhand Match Engine to suggest SH-101 (cargo
   pants) and SH-104 (platform boots).

5. **Secondhand match with sustainability note**
   Student wants a leather jacket. Secondhand Match Engine returns
   SH-102 ($45, vintage, fair condition) with a note: "secondhand saves
   ~X kg CO2 vs. buying new — plus it's one-of-a-kind."

6. **Declutter suggestion**
   System flags ITEM-005 (beige blazer, never worn) as a low-utilization
   item and suggests listing it for resale, linking directly to a
   "create listing" flow.

7. **Chatbot grounded query**
   Student asks the chatbot "do I have anything blue?" — chatbot answers
   citing ITEM-006 (baby blue crop top) specifically, not a generic
   fashion suggestion.

---

## Non-negotiable requirements

- [ ] OCR-extracted tag data (brand, size, material) must be shown for
  student confirmation before saving — never auto-trusted blindly.
- [ ] Outfit suggestions must only reference items actually in the
  student's cataloged wardrobe — never a hallucinated item.
- [ ] Secondhand matches must be clearly distinguished from the
  student's own wardrobe items in the UI.
- [ ] Low-confidence OCR/visual reads must be flagged for manual
  confirmation, not silently guessed.
