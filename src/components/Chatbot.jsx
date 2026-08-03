import { useState, useRef, useEffect } from "react";
import { askStylistBot } from "../lib/api.js";

const SUGGESTIONS = [
  "Do I have anything blue?",
  "What can I wear with my green top?",
  "Do I have anything for a festival?"
];

export default function Chatbot({ wardrobe }) {
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hey! Ask me anything about your actual closet — I only answer from what's really cataloged." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text) => {
    const q = text ?? input;
    if (!q.trim()) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setLoading(true);
    const answer = await askStylistBot(q, wardrobe);
    setMessages((m) => [...m, { role: "bot", text: answer }]);
    setLoading(false);
  };

  return (
    <section className="mx-auto flex h-[70vh] max-w-2xl flex-col rounded-3xl border border-pink-100 bg-paper shadow-soft">
      <div className="border-b border-pink-100 p-4">
        <h2 className="font-display text-xl font-semibold">Ask StyleLoop</h2>
        <p className="text-xs text-ink-soft">Grounded in your {wardrobe.length}-item closet — no generic fashion advice.</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                m.role === "user"
                  ? "bg-pink-500 text-white"
                  : "border border-yellow-200 bg-yellow-50 text-ink"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-yellow-200 bg-yellow-50 px-4 py-2.5 text-sm text-ink-soft">
              thinking…
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="flex flex-wrap gap-2 px-4 pb-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            className="rounded-full border border-pink-200 px-3 py-1 text-xs text-ink-soft hover:bg-pink-50"
          >
            {s}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex gap-2 border-t border-pink-100 p-4"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your closet…"
          className="flex-1 rounded-full border border-pink-200 bg-cloud px-4 py-2 text-sm outline-none focus:border-pink-500"
        />
        <button
          type="submit"
          className="rounded-full bg-gradient-to-r from-pink-500 to-yellow-500 px-5 py-2 text-sm font-semibold text-white shadow-tag hover:opacity-90"
        >
          Send
        </button>
      </form>
    </section>
  );
}
