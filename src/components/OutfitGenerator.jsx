import { useMemo, useState } from "react";
import { generateOutfit } from "../lib/api.js";
import { IMAGE_LIBRARY } from "../data/imageLibrary.js";
import ItemCard from "./ItemCard.jsx";

const OCCASIONS = ["coffee date", "casual hangout", "festival", "going out", "interview / formal", "class"];
const WEATHERS = ["mild", "hot", "cold", "rainy"];
const MOODS = ["comfy", "confident", "playful", "polished"];
const GENDERS = ["any", "male", "female"];

export default function OutfitGenerator({ wardrobe }) {
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [weather, setWeather] = useState(WEATHERS[0]);
  const [mood, setMood] = useState(MOODS[0]);
  const [gender, setGender] = useState(GENDERS[0]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const galleryInspiration = useMemo(() => {
    const pool = gender === "female"
      ? IMAGE_LIBRARY.girlsEssentialGarments.slice(0, 4)
      : gender === "male"
        ? IMAGE_LIBRARY.boysEssentialGarments.slice(0, 4)
        : [...IMAGE_LIBRARY.boysEssentialGarments.slice(0, 2), ...IMAGE_LIBRARY.girlsEssentialGarments.slice(0, 2)];

    return pool.map((item) => ({ name: item.name, url: item.url }));
  }, [gender]);

  const run = async () => {
    setLoading(true);
    const r = await generateOutfit(wardrobe, { occasion, weather, mood, gender, inspiration: galleryInspiration });
    setResult(r);
    setLoading(false);
  };

  const Select = ({ label, value, onChange, options }) => (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-pink-100 bg-cloud px-3 py-2 text-sm capitalize outline-none focus:border-pink-500"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );

  const outfitGroups = result?.outfits || (result?.items ? [{ gender: gender === "any" ? "curated" : gender, title: "Curated look", items: result.items }] : []);

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-pink-100 bg-paper p-6 shadow-soft">
        <h2 className="font-display text-xl font-semibold">Outfit generator</h2>
        <p className="mb-4 text-sm text-ink-soft">
          It reads your closet plus gallery inspiration so it can suggest better male and female-ready outfits.
        </p>
        <div className="grid gap-3 md:grid-cols-4">
          <Select label="Occasion" value={occasion} onChange={setOccasion} options={OCCASIONS} />
          <Select label="Weather" value={weather} onChange={setWeather} options={WEATHERS} />
          <Select label="Mood" value={mood} onChange={setMood} options={MOODS} />
          <Select label="Gender" value={gender} onChange={setGender} options={GENDERS} />
        </div>

        <div className="mt-4 rounded-2xl border border-pink-100 bg-white/70 p-4">
          <p className="text-sm font-semibold text-ink">Gallery inspiration</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {galleryInspiration.map((item) => (
              <div key={item.name} className="overflow-hidden rounded-2xl border border-pink-100 bg-paper">
                <img src={item.url} alt={item.name} className="h-24 w-full object-cover" loading="lazy" />
                <p className="px-3 py-2 text-[11px] font-medium text-ink-soft">{item.name}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={run}
          disabled={loading}
          className="mt-4 rounded-full bg-gradient-to-r from-pink-500 to-yellow-500 px-5 py-2.5 text-sm font-semibold text-white shadow-tag hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Styling…" : "Generate outfit"}
        </button>
      </div>

      {result && (
        <div className="rounded-3xl border border-yellow-200 bg-yellow-50/50 p-6">
          <p className="mb-3 text-sm font-medium text-ink">{result.note}</p>
          {outfitGroups.length > 0 ? (
            <div className="space-y-4">
              {outfitGroups.map((group) => (
                <div key={group.gender} className="rounded-2xl border border-pink-100 bg-white/80 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold capitalize">{group.title || `${group.gender} look`}</h3>
                    <span className="rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-pink-600">
                      {group.gender}
                    </span>
                  </div>
                  {group.items?.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                      {group.items.map((item) => (
                        <ItemCard key={item.itemId} item={item} highlight />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-ink-soft">Add more items to your closet to build this look.</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-soft">Add more items to your closet to unlock this combo.</p>
          )}
        </div>
      )}
    </section>
  );
}
