import { useState } from "react";

export default function ConfirmRecordModal({ record, onConfirm, onCancel }) {
  const [form, setForm] = useState(record);

  const field = (key, label) => {
    const isUnreadable = String(form[key]).startsWith("unreadable");
    return (
      <label className="block">
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {label}
        </span>
        <input
          value={isUnreadable ? "" : form[key]}
          placeholder={isUnreadable ? "unreadable — type it in" : ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-pink-500 ${
            isUnreadable ? "border-yellow-500 bg-yellow-50" : "border-pink-100 bg-cloud"
          }`}
        />
        {isUnreadable && (
          <span className="mt-1 block text-[11px] font-medium text-pink-600">
            ⚠ tag unreadable — please confirm manually
          </span>
        )}
      </label>
    );
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-pink-100 bg-paper p-6 shadow-soft">
        <p className="font-display text-lg font-semibold">Confirm this item</p>
        <p className="mb-4 text-sm text-ink-soft">
          Here's what the vision model and tag OCR picked up. Nothing saves to your closet until you
          confirm — fix anything that's wrong first.
        </p>

        {(form.photo || form.tagPhoto) && (
          <div className="mb-4 flex gap-3">
            {form.photo && (
              <div className="flex-1 rounded-xl border border-pink-100 bg-cloud p-2 text-center">
                <img src={form.photo} alt="Garment" className="mx-auto h-24 w-full object-contain" />
                <span className="mt-1 block text-[10px] font-semibold uppercase text-ink-soft">garment photo</span>
              </div>
            )}
            {form.tagPhoto && (
              <div className="flex-1 rounded-xl border border-yellow-200 bg-cloud p-2 text-center">
                <img src={form.tagPhoto} alt="Tag" className="mx-auto h-24 w-full object-contain" />
                <span className="mt-1 block text-[10px] font-semibold uppercase text-ink-soft">tag photo</span>
              </div>
            )}
          </div>
        )}

        <div className="mb-4 grid grid-cols-2 gap-3">
          {field("type", "Type")}
          {field("color", "Color")}
          {field("styleCategory", "Style")}
          {field("brand", "Brand")}
          {field("size", "Size")}
          {field("material", "Material")}
        </div>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 rounded-full border border-pink-200 px-4 py-2 text-sm font-medium text-ink-soft hover:bg-pink-50"
          >
            Discard
          </button>
          <button
            onClick={() => onConfirm(form)}
            className="flex-1 rounded-full bg-pink-500 px-4 py-2 text-sm font-semibold text-white shadow-tag hover:bg-pink-600"
          >
            Confirm & save
          </button>
        </div>
      </div>
    </div>
  );
}
