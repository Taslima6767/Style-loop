const BASE_TABS = [
  { id: "closet", label: "Closet", emoji: "🧺" },
  { id: "outfit", label: "Outfit Generator", emoji: "✨" },
  { id: "trend", label: "Trend Decoder", emoji: "🔍" },
  { id: "secondhand", label: "Secondhand", emoji: "♻️" },
  { id: "capsule", label: "Capsule & Declutter", emoji: "🧹" },
  { id: "chat", label: "Ask StyleLoop", emoji: "💬" },
  { id: "gallery", label: "Gallery", emoji: "🖼️" }
];

const SNOWFLAKE_TAB = { id: "snowflake", label: "Snowflake Demo", emoji: "☁️" };

export default function Nav({ active, onChange, showSnowflakeDemo = false }) {
  const tabs = showSnowflakeDemo ? [...BASE_TABS, SNOWFLAKE_TAB] : BASE_TABS;
  return (
    <header className="sticky top-0 z-30 border-b border-pink-100 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
        <div className="flex items-center gap-2 pr-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-yellow-500 to-pink-500 text-lg shadow-tag">
            🏷️
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">StyleLoop</span>
        </div>
        <nav className="scrollbar-thin flex flex-1 gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-all ${
                active === t.id
                  ? "border-pink-500 bg-pink-500 text-white shadow-tag"
                  : "border-transparent bg-yellow-50 text-ink-soft hover:border-pink-300 hover:text-ink"
              }`}
            >
              <span className="mr-1">{t.emoji}</span>
              {t.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
