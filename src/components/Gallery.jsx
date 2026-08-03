import { IMAGE_LIBRARY } from "../data/imageLibrary.js";

const SECTIONS = [
  { key: "boysEssentialGarments", title: "Boys' essential garments" },
  { key: "girlsEssentialGarments", title: "Girls' essential garments" },
  { key: "shoes", title: "Shoes" },
  { key: "accessories", title: "Accessories" },
  { key: "secondHandClothesAndShoes", title: "Secondhand clothes & shoes" }
];

export default function Gallery() {
  return (
    <section className="space-y-8">
      <div className="rounded-3xl border border-pink-100 bg-paper p-6 shadow-soft">
        <h2 className="font-display text-xl font-semibold">Image gallery</h2>
        <p className="text-sm text-ink-soft">
          Every photo in the library, grouped by category — the name shown under each image is the
          exact name it was cataloged under, matched to its exact link. Any photo that fails to load
          is hidden automatically instead of breaking the page.
        </p>
      </div>

      {SECTIONS.map(({ key, title }) => (
        <div key={key}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">{title}</h3>
            <span className="garment-tag bg-cloud border border-pink-100 text-[11px] font-medium text-ink-soft">
              {IMAGE_LIBRARY[key].length} items
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
            {IMAGE_LIBRARY[key].map((item) => (
              <figure
                key={item.url}
                className="rounded-2xl border border-pink-100 bg-paper p-2.5 shadow-soft transition-transform hover:-translate-y-1"
              >
                <div className="mb-2 aspect-square w-full overflow-hidden rounded-xl bg-gradient-to-br from-yellow-50 to-pink-50">
                  <img
                    src={item.url}
                    alt={item.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      // Hide the whole card if the link 404s, instead of showing a broken image.
                      e.currentTarget.closest("figure").style.display = "none";
                    }}
                  />
                </div>
                <figcaption className="text-center text-[11px] font-medium leading-snug text-ink">
                  {item.name}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
