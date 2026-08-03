export default function ItemCard({ item, footer, highlight = false }) {
  const photoDescription = `${item.color} ${item.type}`;

  return (
    <div
      className={`group relative rounded-2xl border bg-paper p-4 shadow-soft transition-transform hover:-translate-y-1 ${
        highlight ? "border-pink-500 ring-2 ring-pink-100" : "border-pink-100"
      }`}
    >
      <div className="mb-3 flex h-28 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-yellow-50 to-pink-50 text-5xl">
        {item.photo ? (
          <img
            src={item.photo}
            alt={photoDescription}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.parentElement.dataset.broken = "true";
            }}
          />
        ) : (
          item.emoji || "🏷️"
        )}
      </div>
      <p className="font-display text-base font-semibold capitalize leading-tight">
        {item.color} {item.type}
      </p>
      <p className="mb-1 text-[11px] italic text-ink-soft">photo: {photoDescription}</p>
      <p className="mb-2 text-xs text-ink-soft">{item.itemId} · last worn: {item.lastWorn}</p>
      <div className="flex flex-wrap gap-1.5">
        <span className="garment-tag bg-yellow-100 text-[11px] font-medium text-ink">{item.brand}</span>
        <span className="garment-tag bg-pink-100 text-[11px] font-medium text-ink">size {item.size}</span>
        <span className="garment-tag bg-cloud border border-pink-100 text-[11px] font-medium text-ink-soft">
          {item.styleCategory}
        </span>
      </div>
      {footer && <div className="mt-3">{footer}</div>}
    </div>
  );
}
