import ItemCard from "./ItemCard.jsx";

export default function WardrobeGrid({ wardrobe }) {
  if (!wardrobe.length) {
    return (
      <p className="rounded-2xl border border-dashed border-pink-200 bg-pink-50/50 p-6 text-center text-sm text-ink-soft">
        Your closet is empty — upload your first item above.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {wardrobe.map((item) => (
        <ItemCard key={item.itemId} item={item} />
      ))}
    </div>
  );
}
