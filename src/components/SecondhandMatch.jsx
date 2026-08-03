import { useState, useMemo } from "react";
import { matchSecondhand } from "../lib/api.js";
import { getImageName } from "../data/imageLibrary.js";

export default function SecondhandMatch({ secondhand }) {
  const [query, setQuery] = useState("leather jacket");

  const results = useMemo(() => matchSecondhand(query, secondhand), [query, secondhand]);

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-pink-100 bg-paper p-6 shadow-soft">
        <h2 className="font-display text-xl font-semibold">Secondhand match engine</h2>
        <p className="mb-4 text-sm text-ink-soft">
          Search a wishlist item — results are clearly marked as secondhand, never mixed with your own closet.
        </p>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. cargo pants, leather jacket, platform boots…"
          className="w-full rounded-full border border-pink-200 bg-cloud px-5 py-2.5 text-sm outline-none focus:border-pink-500"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((l) => {
          const photoName = l.photo ? getImageName(l.photo) : null;
          return (
            <div key={l.listingId} className="relative rounded-2xl border border-pink-200 bg-pink-50/40 p-5 shadow-soft">
              <span className="garment-tag absolute -top-2 left-4 bg-pink-500 text-[10px] font-bold uppercase text-white">
                secondhand
              </span>
              <div className="mb-2 h-32 w-full overflow-hidden rounded-xl bg-gradient-to-br from-yellow-50 to-pink-50">
                {l.photo ? (
                  <img
                    src={l.photo}
                    alt={photoName || l.item}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <p className="flex h-full items-center justify-center text-3xl">{l.emoji}</p>
                )}
              </div>
              <p className="font-display font-semibold">{l.item}</p>
              {photoName && <p className="text-[11px] italic text-ink-soft">photo: {photoName}</p>}
              <p className="text-xs text-ink-soft">{l.brand} · {l.condition} · {l.platform}</p>
              <p className="mt-2 font-display text-2xl text-pink-600">${l.price}</p>
              <p className="mt-2 rounded-lg bg-yellow-100 px-2.5 py-1.5 text-[11px] font-medium text-ink">
                🌱 saves ~{l.co2SavedKg}kg CO2 vs. buying new — plus it's one-of-a-kind.
              </p>
            </div>
          );
        })}
        {results.length === 0 && (
          <p className="text-sm text-ink-soft">No matches yet — try a different search.</p>
        )}
      </div>
    </section>
  );
}
