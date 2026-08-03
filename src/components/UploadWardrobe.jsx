import { useState, useRef, useEffect } from "react";
import { analyzeGarmentPhoto, ocrTagPhoto, mergeRecord } from "../lib/api.js";
import { loadImageAsFile } from "../lib/demoAssets.js";
import { IMAGE_LIBRARY } from "../data/imageLibrary.js";
import ConfirmRecordModal from "./ConfirmRecordModal.jsx";

const STEPS = [
  "Capture photos",
  "Visual analysis",
  "OCR tag read",
  "Merge & structure",
  "Your confirmation"
];

const DEMO_CASES = [
  {
    id: "top",
    label: "Demo: knit top",
    hint: "real photo · runs through visual analysis + OCR",
    garment:
      IMAGE_LIBRARY.girlsEssentialGarments.find((g) => g.name === "Ribbed Knit Top") ||
      IMAGE_LIBRARY.girlsEssentialGarments[0]
  },
  {
    id: "jeans",
    label: "Demo: denim jeans",
    hint: "real photo · runs through visual analysis + OCR",
    garment:
      IMAGE_LIBRARY.girlsEssentialGarments.find((g) => g.name === "High-Waisted Jeans") ||
      IMAGE_LIBRARY.girlsEssentialGarments[1]
  },
  {
    id: "sneakers",
    label: "Demo: sneakers",
    hint: "real photo · no tag photo included",
    garment: IMAGE_LIBRARY.shoes.find((g) => g.name === "Classic White Sneakers") || IMAGE_LIBRARY.shoes[0]
  }
];

export default function UploadWardrobe({ wardrobe, onAdd }) {
  const [garmentFile, setGarmentFile] = useState(null);
  const [tagFile, setTagFile] = useState(null);
  const [garmentPreview, setGarmentPreview] = useState(null);
  const [tagPreview, setTagPreview] = useState(null);
  const [simulateBlurry, setSimulateBlurry] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);
  const [record, setRecord] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [generatingDemo, setGeneratingDemo] = useState(null);
  const garmentInput = useRef(null);
  const tagInput = useRef(null);

  // Build/revoke object URL previews whenever the selected files change,
  // so the actual photo (uploaded OR loaded demo photo) is visible
  // in the dropzone instead of just a filename.
  useEffect(() => {
    if (!garmentFile) return setGarmentPreview(null);
    const url = URL.createObjectURL(garmentFile);
    setGarmentPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [garmentFile]);

  useEffect(() => {
    if (!tagFile) return setTagPreview(null);
    const url = URL.createObjectURL(tagFile);
    setTagPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [tagFile]);

  const setGarment = (file) => {
    setGarmentFile(file);
  };
  const setTag = (file) => {
    setTagFile(file);
  };

  const runPipeline = async (gFile = garmentFile, tFile = tagFile, forceBlurry = simulateBlurry) => {
    if (!gFile) return;
    setStepIndex(1);
    const visual = await analyzeGarmentPhoto(gFile);
    setStepIndex(2);
    const ocr = await ocrTagPhoto(tFile, { simulateBlurry: forceBlurry || !tFile });
    setStepIndex(3);
    const nextId = `ITEM-${String(wardrobe.length + 1).padStart(3, "0")}`;
    const merged = mergeRecord({
      visual,
      ocr,
      itemId: nextId,
      photo: URL.createObjectURL(gFile),
      tagPhoto: tFile ? URL.createObjectURL(tFile) : null
    });
    setRecord(merged);
    setStepIndex(4);
    setShowConfirm(true);
  };

  const runDemoCase = async (demo) => {
    setGeneratingDemo(demo.id);
    const gFile = await loadImageAsFile(demo.garment.url, demo.garment.name);
    setGarment(gFile);
    setTag(null);
    setGeneratingDemo(null);
    await runPipeline(gFile, null, false);
  };

  const reset = () => {
    setGarmentFile(null);
    setTagFile(null);
    setSimulateBlurry(false);
    setStepIndex(-1);
    setRecord(null);
    setShowConfirm(false);
    if (garmentInput.current) garmentInput.current.value = "";
    if (tagInput.current) tagInput.current.value = "";
  };

  const busy = generatingDemo !== null || (stepIndex >= 1 && stepIndex < 4);

  return (
    <section className="rounded-3xl border border-pink-100 bg-paper p-6 shadow-soft">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">Add an item</h2>
          <p className="text-sm text-ink-soft">
            Front-of-garment photo (required) + a tag close-up (optional, improves accuracy).
          </p>
        </div>
        <span className="garment-tag hidden shrink-0 bg-yellow-100 text-xs font-semibold sm:inline-flex">
          {wardrobe.length} items cataloged
        </span>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <label className="relative block cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50/40 p-5 text-center transition hover:border-pink-400">
          <input
            ref={garmentInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setGarment(e.target.files?.[0] || null)}
          />
          {garmentFile && garmentPreview ? (
            <>
              <img
                src={garmentPreview}
                alt="Garment preview"
                className="mx-auto h-32 w-32 rounded-xl border border-pink-200 bg-white object-contain"
              />
              <p className="mt-2 truncate text-xs font-medium text-ink">{garmentFile?.name}</p>
              <p className="text-[11px] text-pink-600">tap to replace</p>
            </>
          ) : (
            <>
              <p className="text-3xl">📸</p>
              <p className="mt-1 text-sm font-semibold">Garment photo</p>
              <p className="text-xs text-ink-soft">required</p>
            </>
          )}
        </label>

        <label className="relative block cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-yellow-300 bg-yellow-50/60 p-5 text-center transition hover:border-yellow-500">
          <input
            ref={tagInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setTag(e.target.files?.[0] || null)}
          />
          {tagFile && tagPreview ? (
            <>
              <img
                src={tagPreview}
                alt="Tag preview"
                className="mx-auto h-32 w-32 rounded-xl border border-yellow-300 bg-white object-contain"
              />
              <p className="mt-2 truncate text-xs font-medium text-ink">{tagFile?.name}</p>
              <p className="text-[11px] text-pink-600">tap to replace</p>
            </>
          ) : (
            <>
              <p className="text-3xl">🔖</p>
              <p className="mt-1 text-sm font-semibold">Tag / label close-up</p>
              <p className="text-xs text-ink-soft">optional</p>
            </>
          )}
        </label>
      </div>

      <label className="mb-4 flex items-center gap-2 text-xs text-ink-soft">
        <input
          type="checkbox"
          checked={simulateBlurry}
          onChange={(e) => setSimulateBlurry(e.target.checked)}
          className="h-4 w-4 rounded border-pink-300 text-pink-500 focus:ring-pink-400"
        />
        Force low-confidence result for my own uploaded tag photo
      </label>

      <button
        onClick={() => runPipeline()}
        disabled={!garmentFile || busy}
        className="w-full rounded-full bg-gradient-to-r from-pink-500 to-yellow-500 px-5 py-2.5 text-sm font-semibold text-white shadow-tag transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {stepIndex >= 1 && stepIndex < 4 ? "Reading photo…" : "Run photo pipeline"}
      </button>

      <div className="mt-5 rounded-2xl border border-dashed border-pink-200 bg-pink-50/30 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          No photos handy? Generate a test case
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {DEMO_CASES.map((demo) => (
            <button
              key={demo.id}
              onClick={() => runDemoCase(demo)}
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
          These load a real photo and run it through the same pipeline as your own upload — including real
          vision/OCR calls when mock mode is off.
        </p>
      </div>

      {stepIndex >= 0 && (
        <ol className="mt-5 flex flex-wrap gap-2 text-xs">
          {STEPS.map((s, i) => (
            <li
              key={s}
              className={`rounded-full border px-3 py-1 ${
                i <= stepIndex
                  ? "border-pink-500 bg-pink-500 text-white"
                  : "border-pink-100 bg-cloud text-ink-soft"
              }`}
            >
              {i + 1}. {s}
            </li>
          ))}
        </ol>
      )}

      {showConfirm && record && (
        <ConfirmRecordModal
          record={record}
          onCancel={reset}
          onConfirm={(finalRecord) => {
            onAdd(finalRecord);
            reset();
          }}
        />
      )}
    </section>
  );
}
