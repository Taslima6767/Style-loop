import { useState, useEffect } from "react";
import { decodeTrend, matchSecondhand } from "../lib/api.js";
import { loadImageAsFile } from "../lib/demoAssets.js";
import { IMAGE_LIBRARY } from "../data/imageLibrary.js";
import ItemCard from "./ItemCard.jsx";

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

const DEMO_TRENDS = [
  {
    id: "y2k",
    label: "Demo: Y2K streetwear",
    hint: "crop top + cargo pants + platforms",
    matchText: "y2k streetwear cargo platform crop top",
    photo:
      IMAGE_LIBRARY.girlsEssentialGarments.find((g) => g.name === "Oversized Graphic Tee") ||
      IMAGE_LIBRARY.girlsEssentialGarments[0]
  },
  {
    id: "coquette",
    label: "Demo: coquette",
    hint: "slip dress + mary janes + cardigan",
    matchText: "coquette bow ballet slip dress cardigan",
    photo:
      IMAGE_LIBRARY.girlsEssentialGarments.find((g) => g.name === "Cotton Sundress") ||
      IMAGE_LIBRARY.girlsEssentialGarments[0]
  },
  {
    id: "clean-girl",
    label: "Demo: clean girl / minimal",
    hint: "blazer + trousers + loafers",
    matchText: "minimal clean girl office blazer loafers",
    photo:
      IMAGE_LIBRARY.girlsEssentialGarments.find((g) => g.name === "Trench Coat") ||
      IMAGE_LIBRARY.girlsEssentialGarments[0]
  }
];

export default function TrendDecoder({ wardrobe, secondhand, onJumpToSecondhand }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generatingDemo, setGeneratingDemo] = useState(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const run = async (photoFile = file, matchText = null) => {
    setLoading(true);
    const r = await decodeTrend(matchText || photoFile || "y2k streetwear cargo platform", wardrobe);
    setResult(r);
    setLoading(false);
  };

  const runDemo = async (demo) => {
    setGeneratingDemo(demo.id);
    const demoFile = await loadImageAsFile(demo.photo.url, demo.photo.name);
    setFile(demoFile);
    setGeneratingDemo(null);
    await run(demoFile, demo.matchText);
  };

  const pieces = normalizeList(result?.pieces);
  const palette = normalizeList(result?.palette);
  const missing = normalizeList(result?.missing);
  const missingMatches = result
    ? missing.flatMap((piece) => matchSecondhand(piece, secondhand))
    : [];

  const busy = loading || generatingDemo !== null;

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-pink-100 bg-paper p-6 shadow-soft">
        <h2 className="font-display text-xl font-semibold">Trend decoder</h2>
        <p className="mb-4 text-sm text-ink-soft">
          Upload a trend / inspo photo — we'll break it down and check it against your real closet.
        </p>
        <label className="mb-4 block cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50/40 p-5 text-center hover:border-pink-400">
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          {file && preview ? (
            <>
              <img src={preview} alt="Trend inspo" className="mx-auto h-40 w-full max-w-sm rounded-xl border border-pink-200 bg-white object-contain" />
              <p className="mt-2 truncate text-xs font-medium text-ink">{file?.name}</p>
              <p className="text-[11px] text-pink-600">tap to replace</p>
            </>
          ) : (
            <>
              <p className="text-3xl">🖼️</p>
              <p className="mt-1 text-sm font-semibold">Upload trend photo (try a Y2K, coquette, or clean-girl look)</p>
            </>
          )}
        </label>
        <button
          onClick={() => run()}
          disabled={busy}
          className="rounded-full bg-gradient-to-r from-pink-500 to-yellow-500 px-5 py-2.5 text-sm font-semibold text-white shadow-tag hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Decoding…" : "Decode trend"}
        </button>

        <div className="mt-5 rounded-2xl border border-dashed border-pink-200 bg-pink-50/30 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
            No inspo photo handy? Generate a test case
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {DEMO_TRENDS.map((demo) => (
              <button
                key={demo.id}
                onClick={() => runDemo(demo)}
                disabled={busy}
                className="rounded-xl border border-pink-200 bg-paper p-3 text-left text-xs transition hover:border-pink-400 hover:bg-pink-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="block font-semibold text-ink">
                  {generatingDemo === demo.id ? "Generating photo…" : demo.label}
                </span>
                <span className="text-ink-soft">{demo.hint}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-ink-soft">
            Loads a real photo and decodes it through the same path as an upload — real vision calls
            included when mock mode is off.
          </p>
        </div>
      </div>

      {result && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-pink-100 bg-paper p-6">
            <h3 className="mb-2 font-display font-semibold">Breakdown</h3>
            {preview && (
              <img
                src={preview}
                alt="Trend inspo"
                className="mb-3 h-32 w-full rounded-xl border border-pink-100 object-contain"
              />
            )}
            <p className="mb-1 text-sm"><span className="font-semibold">Key pieces:</span> {pieces.join(", ") || "No pieces detected"}</p>
            <p className="mb-1 text-sm"><span className="font-semibold">Palette:</span> {palette.join(", ") || "No palette detected"}</p>
            <p className="mb-3 text-sm"><span className="font-semibold">Silhouette:</span> {result.silhouette}</p>
            <p className="rounded-xl bg-yellow-50 p-3 text-sm font-medium">{result.verdict}</p>
          </div>

          <div className="rounded-3xl border border-pink-100 bg-paper p-6">
            <h3 className="mb-2 font-display font-semibold">You already own</h3>
            {result.owned.length ? (
              <div className="grid grid-cols-2 gap-3">
                {result.owned.map((i) => (
                  <ItemCard key={i.itemId} item={i} highlight />
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-soft">None of these pieces are in your closet yet.</p>
            )}
          </div>
        </div>
      )}

      {result && missing.length > 0 && (
        <div className="rounded-3xl border border-yellow-300 bg-yellow-50/60 p-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display font-semibold">
              Missing: {missing.join(", ")} — secondhand matches
            </h3>
            <button
              onClick={onJumpToSecondhand}
              className="rounded-full border border-pink-300 px-3 py-1 text-xs font-semibold text-pink-600 hover:bg-pink-50"
            >
              Open full Secondhand tab →
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {missingMatches.slice(0, 3).map((l) => (
              <div key={l.listingId} className="rounded-2xl border border-pink-100 bg-paper p-4">
                <div className="mb-2 h-20 w-full overflow-hidden rounded-lg bg-gradient-to-br from-yellow-50 to-pink-50">
                  {l.photo ? (
                    <img src={l.photo} alt={l.item} className="h-full w-full object-cover" />
                  ) : (
                    <p className="flex h-full items-center justify-center text-2xl">{l.emoji}</p>
                  )}
                </div>
                <p className="font-semibold">{l.item}</p>
                <p className="text-xs text-ink-soft">{l.brand} · {l.condition}</p>
                <p className="mt-1 font-display text-lg text-pink-600">${l.price}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
