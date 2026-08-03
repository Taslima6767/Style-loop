import { useEffect, useMemo, useState } from "react";

const SCENARIOS = [
  {
    id: "capsule",
    title: "Capsule remix",
    subtitle: "Turn the current wardrobe into a polished, wearable capsule",
    promptTemplate: (summary, prompt) =>
      `${prompt}\n\nWardrobe snapshot: ${summary.wardrobeCount} items, strongest categories are ${summary.categories}, with ${summary.secondhandCount} secondhand suggestions available. Recommended move: build a ${summary.anchorColor}-leaning capsule with ${summary.anchorCategory} as the hero piece.`
  },
  {
    id: "trend",
    title: "Trend signal",
    subtitle: "Spot the most relevant trend signals from the closet",
    promptTemplate: (summary, prompt) =>
      `${prompt}\n\nTrend readout: the closet leans toward ${summary.anchorCategory} and ${summary.anchorColor}. The most useful trend story is a mix of soft utility and statement texture, with the strongest signal coming from ${summary.categories}.`
  },
  {
    id: "outfit",
    title: "Outfit generator",
    subtitle: "Generate a fast outfit plan that feels live and practical",
    promptTemplate: (summary, prompt) =>
      `${prompt}\n\nOutfit plan: ${summary.wardrobeCount} pieces are available, and the best starting point is to pair ${summary.anchorCategory} with ${summary.anchorColor} accents. Use the secondhand pool to fill any missing gaps without overbuying.`
  }
];

function buildSummary(wardrobe = [], secondhand = []) {
  const categories = wardrobe.reduce((acc, item) => {
    const key = item?.category || "misc";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const categoryList = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, count]) => `${count} ${name}`)
    .join(", ");

  const anchorCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0]?.[0] || "tops";
  const anchorColor = wardrobe[0]?.color || "neutral";

  return {
    wardrobeCount: wardrobe.length,
    categories: categoryList || "a balanced mix",
    anchorCategory,
    anchorColor,
    secondhandCount: secondhand.length
  };
}

export default function SnowflakeDemo({ wardrobe = [], secondhand = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prompt, setPrompt] = useState("Use Snowflake Cortex AI to explain the best capsule wardrobe mix from the current closet.");
  const [insight, setInsight] = useState("");

  const summary = useMemo(() => buildSummary(wardrobe, secondhand), [wardrobe, secondhand]);
  const activeScenario = SCENARIOS[activeIndex];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((value) => (value + 1) % SCENARIOS.length);
    }, 3500);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setInsight(activeScenario.promptTemplate(summary, prompt));
  }, [activeScenario, summary, prompt]);

  return (
    <section className="space-y-4 rounded-[2rem] border border-sky-100 bg-white/90 p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">
            Live Snowflake demo
          </p>
          <h2 className="font-display text-2xl font-semibold text-ink">
            Dynamic fashion insights from your real wardrobe data
          </h2>
        </div>
        <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-sm font-medium text-sky-700">
          Frontend-only preview
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.95fr]">
        <div className="rounded-2xl bg-sky-50 p-4">
          <div className="flex flex-wrap gap-2">
            {SCENARIOS.map((scenario, index) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                  index === activeIndex
                    ? "bg-sky-600 text-white"
                    : "bg-white text-sky-700 hover:bg-sky-100"
                }`}
              >
                {scenario.title}
              </button>
            ))}
          </div>

          <h3 className="mt-4 font-display text-xl font-semibold text-ink">{activeScenario.subtitle}</h3>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            This demo reacts to the wardrobe currently loaded in StyleLoop, so the suggestion feels
            more like a live experience than a static mockup.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/80 bg-white/80 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-ink-soft">Closet items</p>
              <p className="mt-1 text-lg font-semibold text-ink">{summary.wardrobeCount}</p>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/80 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-ink-soft">Secondhand picks</p>
              <p className="mt-1 text-lg font-semibold text-ink">{summary.secondhandCount}</p>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/80 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-ink-soft">Anchor piece</p>
              <p className="mt-1 text-lg font-semibold text-ink">{summary.anchorCategory}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-semibold text-ink" htmlFor="snowflake-prompt">
            Try a prompt
          </label>
          <textarea
            id="snowflake-prompt"
            rows="4"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            className="w-full rounded-2xl border border-pink-200 bg-paper p-3 text-sm text-ink outline-none ring-0"
          />
          <button
            type="button"
            onClick={() => setInsight(activeScenario.promptTemplate(summary, prompt))}
            className="rounded-full bg-pink-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pink-600"
          >
            Refresh insight
          </button>

          <div className="rounded-2xl border border-dashed border-pink-200 bg-gradient-to-br from-pink-50 to-yellow-50 p-4">
            <p className="text-sm font-semibold text-ink">Live Snowflake-style response</p>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink-soft">{insight}</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-ink-soft">
        This preview stays frontend-only. When you connect a real Snowflake endpoint later, the same
        experience can replace the local demo text with live backend results.
      </p>
    </section>
  );
}
