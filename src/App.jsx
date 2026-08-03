import { useState } from "react";
import Nav from "./components/Nav.jsx";
import UploadWardrobe from "./components/UploadWardrobe.jsx";
import WardrobeGrid from "./components/WardrobeGrid.jsx";
import OutfitGenerator from "./components/OutfitGenerator.jsx";
import TrendDecoder from "./components/TrendDecoder.jsx";
import SecondhandMatch from "./components/SecondhandMatch.jsx";
import CapsuleDeclutter from "./components/CapsuleDeclutter.jsx";
import Chatbot from "./components/Chatbot.jsx";
import Gallery from "./components/Gallery.jsx";
import SnowflakeDemo from "./components/SnowflakeDemo.jsx";
import initialWardrobe from "./data/wardrobe.json";
import secondhandData from "./data/secondhand.json";

export default function App() {
  const [tab, setTab] = useState("closet");
  const [wardrobe, setWardrobe] = useState(initialWardrobe);
  const showSnowflakeDemo = import.meta.env.VITE_SHOW_SNOWFLAKE_DEMO === "true";

  const addItem = (item) => setWardrobe((w) => [...w, item]);

  return (
    <div className="min-h-screen">
      <Nav active={tab} onChange={setTab} showSnowflakeDemo={showSnowflakeDemo} />

      {tab === "closet" && (
        <section className="relative overflow-hidden border-b border-pink-100 px-5 pb-10 pt-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-blob bg-yellow-100 float-soft" />
          <div className="pointer-events-none absolute -left-10 top-20 h-40 w-40 rounded-blob bg-pink-100 float-soft" />
          <div className="relative mx-auto max-w-3xl text-center">
            <span className="garment-tag mb-4 inline-flex bg-yellow-100 text-xs font-semibold text-ink">
              your closet, decoded
            </span>
            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
              Style what you <span className="text-pink-600">already own</span>.
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-ink-soft">
              Catalog your real wardrobe from photos, get outfit ideas built only from your own closet,
              and find secondhand matches for the pieces you don't have yet.
            </p>
          </div>
        </section>
      )}

      <main className="mx-auto max-w-6xl space-y-8 px-5 py-8">
        {tab === "closet" && (
          <>
            <UploadWardrobe wardrobe={wardrobe} onAdd={addItem} />
            <div>
              <h2 className="mb-3 font-display text-xl font-semibold">Your closet</h2>
              <WardrobeGrid wardrobe={wardrobe} />
            </div>
          </>
        )}

        {tab === "outfit" && <OutfitGenerator wardrobe={wardrobe} />}

        {tab === "trend" && (
          <TrendDecoder
            wardrobe={wardrobe}
            secondhand={secondhandData}
            onJumpToSecondhand={() => setTab("secondhand")}
          />
        )}

        {tab === "secondhand" && <SecondhandMatch secondhand={secondhandData} />}

        {tab === "capsule" && (
          <CapsuleDeclutter wardrobe={wardrobe} onJumpToSecondhand={() => setTab("secondhand")} />
        )}

        {tab === "chat" && <Chatbot wardrobe={wardrobe} />}

        {tab === "gallery" && <Gallery />}

        {showSnowflakeDemo && tab === "snowflake" && (
          <SnowflakeDemo wardrobe={wardrobe} secondhand={secondhandData} />
        )}
      </main>

      <footer className="border-t border-pink-100 px-5 py-6 text-center text-xs text-ink-soft">
        StyleLoop prototype — mock secondhand data stands in for real marketplaces in this demo.
      </footer>
    </div>
  );
}
