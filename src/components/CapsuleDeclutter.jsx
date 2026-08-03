import { suggestDeclutter } from "../lib/api.js";
import ItemCard from "./ItemCard.jsx";

export default function CapsuleDeclutter({ wardrobe, onJumpToSecondhand }) {
  const { flagged, capsule } = suggestDeclutter(wardrobe);

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-pink-100 bg-paper p-6 shadow-soft">
        <h2 className="font-display text-xl font-semibold">Capsule & declutter</h2>
        <p className="text-sm text-ink-soft">
          Low-utilization items are flagged for resale; everything else forms your working capsule.
        </p>
      </div>

      <div className="rounded-3xl border border-yellow-300 bg-yellow-50/60 p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display font-semibold">Flagged to sell / donate</h3>
          {flagged.length > 0 && (
            <button
              onClick={onJumpToSecondhand}
              className="rounded-full border border-pink-300 px-3 py-1 text-xs font-semibold text-pink-600 hover:bg-pink-50"
            >
              List on Secondhand →
            </button>
          )}
        </div>
        {flagged.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {flagged.map((i) => (
              <ItemCard
                key={i.itemId}
                item={i}
                footer={<span className="text-xs font-semibold text-pink-600">low utilization</span>}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-soft">Nothing to flag — your closet is well used.</p>
        )}
      </div>

      <div className="rounded-3xl border border-pink-100 bg-paper p-6">
        <h3 className="mb-3 font-display font-semibold">Your capsule ({capsule.length} pieces)</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {capsule.map((i) => (
            <ItemCard key={i.itemId} item={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
