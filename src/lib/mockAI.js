// mockAI.js
// -----------------------------------------------------------------------
// Prototype "AI layer". This simulates the Groq vision / OCR / chat calls
// described in the build spec so the app is fully demoable with zero API
// keys. When VITE_USE_MOCK is not "true" and a backend is deployed, the
// same-shaped calls in `lib/api.js` are swapped for real POSTs to /api/*,
// which call Groq for real (see api/*.js).
// -----------------------------------------------------------------------

import { IMAGE_LIBRARY } from "../data/imageLibrary.js";

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

const GARMENT_GUESSES = [
  { type: "top", color: "sage green", pattern: "solid", styleCategory: "casual" },
  { type: "hoodie", color: "charcoal grey", pattern: "solid", styleCategory: "streetwear" },
  { type: "dress", color: "black", pattern: "solid", styleCategory: "going-out" },
  { type: "jeans", color: "light wash denim", pattern: "solid", styleCategory: "casual" },
  { type: "skirt", color: "plaid red", pattern: "plaid", styleCategory: "Y2K/streetwear" },
  { type: "jacket", color: "beige", pattern: "solid", styleCategory: "formal" }
];

const BRAND_GUESSES = ["Uniqlo", "Zara", "H&M", "Brandy Melville", "Levi's", "Shein", "Aritzia"];
const SIZES = ["XS", "S", "M", "L", "28", "30"];
const MATERIALS = ["100% cotton", "95% cotton, 5% spandex", "polyester blend", "99% cotton, 1% elastane"];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fileHintType(fileName = "") {
  const n = fileName.toLowerCase();
  if (n.includes("dress")) return "dress";
  if (n.includes("jean") || n.includes("denim")) return "jeans";
  if (n.includes("shoe") || n.includes("sneaker") || n.includes("boot")) return "shoes";
  if (n.includes("jacket") || n.includes("blazer") || n.includes("coat")) return "outerwear";
  if (n.includes("crop") || n.includes("top") || n.includes("tee") || n.includes("shirt")) return "top";
  return null;
}

/** Step 2 of the pipeline: visual analysis of the garment photo. */
export async function analyzeGarmentPhoto(file) {
  await delay(900);
  const hint = fileHintType(file?.name);
  const base = hint
    ? GARMENT_GUESSES.find((g) => g.type.includes(hint)) || pick(GARMENT_GUESSES)
    : pick(GARMENT_GUESSES);
  return { ...base, source: "vision-model" };
}

/** Step 3 of the pipeline: OCR pass on the tag/label photo. */
export async function ocrTagPhoto(file, { simulateBlurry = false } = {}) {
  await delay(1100);
  if (simulateBlurry || !file) {
    return {
      brand: "unreadable — please confirm manually",
      size: "unreadable — please confirm manually",
      material: "unreadable — please confirm manually",
      confidence: "low"
    };
  }
  return {
    brand: pick(BRAND_GUESSES),
    size: pick(SIZES),
    material: pick(MATERIALS),
    confidence: "high"
  };
}

/** Step 4: merge visual + OCR into one structured record for confirmation. */
export function mergeRecord({ visual, ocr, itemId, condition = "good", photo = null, tagPhoto = null }) {
  return {
    itemId,
    type: visual.type,
    color: visual.color,
    pattern: visual.pattern,
    styleCategory: visual.styleCategory,
    brand: ocr.brand,
    size: ocr.size,
    material: ocr.material,
    condition,
    lastWorn: "Never worn",
    emoji: "🏷️",
    photo,
    tagPhoto
  };
}

const OCCASION_STYLE = {
  "casual hangout": ["casual"],
  "coffee date": ["casual"],
  "festival": ["Y2K/streetwear", "streetwear"],
  "going out": ["going-out"],
  "interview / formal": ["formal"],
  "class": ["casual"]
};

/** Feature 2: outfit generator — only ever composes items that exist in the wardrobe. */
export async function generateOutfit(wardrobe, { occasion, weather, mood, gender = "any", inspiration = [] }) {
  await delay(700);
  const wantedStyles = OCCASION_STYLE[occasion] || ["casual"];
  const pool = wardrobe.filter((i) => wantedStyles.includes(i.styleCategory) || ["casual", "streetwear", "formal", "going-out"].includes(i.styleCategory));
  const fallbackPool = pool.length ? pool : wardrobe;

  // Helper: check if item type matches any of the search terms
  const typeMatches = (itemType, searchTerms) => {
    const lowerType = itemType.toLowerCase();
    return searchTerms.some(term => lowerType.includes(term.toLowerCase()) || term.toLowerCase().includes(lowerType.split(' ')[0]));
  };

  const findItem = (types) => {
    let result = fallbackPool.find((i) => typeMatches(i.type, types));
    if (!result) result = wardrobe.find((i) => typeMatches(i.type, types));
    return result;
  };

  const findTopItems = () => fallbackPool.filter((i) => typeMatches(i.type, ["top", "shirt", "tee", "blouse", "graphic", "crop"]));
  const findBottomItems = () => fallbackPool.filter((i) => typeMatches(i.type, ["jeans", "pants", "skirt", "trousers", "cargo"]));
  const pickShoes = () => wardrobe.find((i) => typeMatches(i.type, ["sneakers", "shoes", "boots"]));
  const pickLayer = () => fallbackPool.find((i) => typeMatches(i.type, ["blazer", "jacket", "cardigan", "hoodie", "trench", "coat"]));
  const pickDress = () => fallbackPool.find((i) => typeMatches(i.type, ["dress"]));

  const buildLook = (targetGender) => {
    if (targetGender === "female") {
      const dress = pickDress();
      if (dress) {
        // Dress + shoes + optional layer
        return [dress, pickShoes(), pickLayer()].filter(Boolean);
      }
      // Top + bottom + shoes + optional layer
      const tops = findTopItems();
      const bottoms = findBottomItems();
      const top = tops.length ? tops[Math.floor(Math.random() * tops.length)] : findItem(["top"]);
      const bottom = bottoms.length ? bottoms[Math.floor(Math.random() * bottoms.length)] : findItem(["jeans", "skirt"]);
      const shoes = pickShoes();
      const layer = pickLayer();
      return [top, bottom, shoes, layer].filter(Boolean);
    }

    // Male look: shirt/top + pants + shoes + optional layer for cold weather
    const tops = findTopItems();
    const bottoms = findBottomItems();
    const top = tops.length ? tops[Math.floor(Math.random() * tops.length)] : findItem(["shirt", "top"]);
    const bottom = bottoms.length ? bottoms[Math.floor(Math.random() * bottoms.length)] : findItem(["jeans", "cargo", "trousers"]);
    const shoes = pickShoes();
    const layer = weather === "cold" ? pickLayer() : null;
    return [top, bottom, shoes, layer].filter(Boolean);
  };

  const maleLook = buildLook("male");
  const femaleLook = buildLook("female");
  const outfits = [];

  if (maleLook.length) {
    outfits.push({
      gender: "male",
      title: "Male outfit",
      items: maleLook,
      rationale: `Crisp layers with ${maleLook[0]?.color || "neutral"} tones, ${maleLook[1]?.type || "bottoms"}, and everyday comfort.`
    });
  }

  if (femaleLook.length) {
    outfits.push({
      gender: "female",
      title: "Female outfit",
      items: femaleLook,
      rationale: `Polished and versatile with ${femaleLook[0]?.color || "soft"} tones and effortless styling inspired by the gallery picks.`
    });
  }

  if (!outfits.length) {
    outfits.push({
      gender: "curated",
      title: "Curated look",
      items: [],
      rationale: "Add a few more closet pieces to unlock stronger outfit suggestions."
    });
  }

  // Filter to requested gender
  const primaryOutfits = gender === "male"
    ? outfits.filter((o) => o.gender === "male")
    : gender === "female"
      ? outfits.filter((o) => o.gender === "female")
      : outfits;

  return {
    occasion,
    weather,
    mood,
    gender,
    inspiration: inspiration.slice(0, 4),
    outfits: primaryOutfits,
    items: primaryOutfits[0]?.items || [],
    note:
      primaryOutfits[0]?.items?.length > 0
        ? `✨ ${gender === "any" ? "Dual gender outfits" : `${primaryOutfits[0].gender} outfit`} for ${occasion}. Styled with your wardrobe + gallery inspiration.`
        : "Add more items to your closet to unlock better outfit suggestions."
  };
}

const TREND_LIBRARY = [
  {
    keywords: ["y2k", "streetwear", "cargo", "platform"],
    pieces: ["crop top", "cargo pants", "platform shoes"],
    palette: ["baby blue", "khaki", "black"],
    silhouette: "cropped + baggy, low-rise"
  },
  {
    keywords: ["coquette", "bow", "ballet"],
    pieces: ["slip dress", "mary janes", "cardigan"],
    palette: ["ivory", "baby pink", "black"],
    silhouette: "fitted bodice, soft flowing skirt"
  },
  {
    keywords: ["minimal", "clean girl", "office"],
    pieces: ["blazer", "trousers", "loafers"],
    palette: ["beige", "white", "black"],
    silhouette: "tailored, structured"
  }
];

/** Feature 3: trend decoder + "is this my style" check. */
export async function decodeTrend(fileOrText, wardrobe) {
  await delay(1000);
  const raw = (typeof fileOrText === "string" ? fileOrText : fileOrText?.name || "").toLowerCase();
  // Normalize hyphens/underscores to spaces so multi-word keywords like
  // "clean girl" still match filenames like "demo-trend-clean-girl.png".
  const text = raw.replace(/[-_]/g, " ");
  const match =
    TREND_LIBRARY.find((t) => t.keywords.some((k) => text.includes(k))) || TREND_LIBRARY[0];

  const owned = [];
  const missing = [];
  match.pieces.forEach((piece) => {
    const found = wardrobe.find(
      (w) => w.type.toLowerCase().includes(piece.split(" ")[0]) || piece.includes(w.type.toLowerCase())
    );
    if (found) owned.push(found);
    else missing.push(piece);
  });

  const verdict =
    owned.length >= match.pieces.length / 2
      ? `You already own ${owned.length} of these ${match.pieces.length} pieces — you're closer to this trend than you think.`
      : `This leans a little outside your usual style — here's why: your closet skews more casual/everyday than this trend's silhouette.`;

  return {
    pieces: match.pieces,
    palette: match.palette,
    silhouette: match.silhouette,
    owned,
    missing,
    verdict
  };
}

/** Feature 4: secondhand match engine — ranks mock listings for missing pieces. */
export function matchSecondhand(query, secondhand) {
  const q = query.toLowerCase();
  const scored = secondhand.map((listing) => {
    const hay = `${listing.item} ${listing.brand}`.toLowerCase();
    let score = 0;
    q.split(" ").forEach((word) => {
      if (word.length > 2 && hay.includes(word)) score += 1;
    });
    return { ...listing, score };
  });
  const ranked = scored.sort((a, b) => b.score - a.score || a.price - b.price);
  return ranked.filter((r) => r.score > 0).length ? ranked.filter((r) => r.score > 0) : ranked.slice(0, 3);
}

/** Feature 5: capsule + declutter suggestions from real wardrobe usage. */
export function suggestDeclutter(wardrobe) {
  const flagged = wardrobe.filter(
    (i) => i.lastWorn === "Never worn" || i.lastWorn.includes("month")
  );
  const keep = wardrobe.filter((i) => !flagged.includes(i));
  return { flagged, capsule: keep };
}

const COLOR_WORDS = ["green", "blue", "black", "white", "beige", "red", "pink", "denim"];

/** Feature 6: wardrobe-grounded style chatbot — simple rule-based NLU over real items. */
export async function askStylistBot(question, wardrobe) {
  await delay(500);
  const q = question.toLowerCase();

  const colorHit = COLOR_WORDS.find((c) => q.includes(c));
  if (colorHit) {
    const matches = wardrobe.filter((i) => i.color.toLowerCase().includes(colorHit));
    if (matches.length) {
      return `Yes — you have ${matches
        .map((m) => `${m.emoji} your ${m.color} ${m.type} (${m.itemId})`)
        .join(" and ")}.`;
    }
    return `Nothing ${colorHit} in your closet right now — that could be a good secondhand search.`;
  }

  if (q.includes("festival")) {
    const streetwear = wardrobe.filter((i) => i.styleCategory.toLowerCase().includes("streetwear"));
    if (streetwear.length) {
      return `For a festival, start with ${streetwear
        .map((s) => `your ${s.color} ${s.type} (${s.itemId})`)
        .join(", ")}. Check the Secondhand tab to fill in cargo pants or platforms.`;
    }
    return `You don't have festival-leaning pieces cataloged yet — try the Trend Decoder to see what to add.`;
  }

  if (q.includes("wear with") || q.includes("pair")) {
    const target = wardrobe.find((i) => q.includes(i.type.toLowerCase()) || q.includes(i.color.toLowerCase()));
    if (target) {
      const others = wardrobe.filter((i) => i.itemId !== target.itemId).slice(0, 2);
      return `Pair your ${target.color} ${target.type} with ${others
        .map((o) => `${o.color} ${o.type}`)
        .join(" and ")} for an easy fit.`;
    }
  }

  const fallback = wardrobe.slice(0, 2);
  return `Based on your actual closet, try ${fallback
    .map((f) => `your ${f.color} ${f.type} (${f.itemId})`)
    .join(" + ")}. Ask me about a color, occasion, or item and I'll pull from what you really own.`;
}
