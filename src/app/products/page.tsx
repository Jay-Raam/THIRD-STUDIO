"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import productsData from "@/data/products.json";
import { playPluck } from "@/utils/haptics";
import CompareDrawer from "@/components/CompareDrawer";

type ViewType = "IMG" | "TXT";

export default function ProductsIndex() {
  const products = productsData.products;
  const [viewType, setViewType] = useState<ViewType>("IMG");
  const [gridScale, setGridScale] = useState<number>(2);
  const [hoveredProductSlug, setHoveredProductSlug] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [materialFilter, setMaterialFilter] = useState<string>("ALL");

  const [compareList, setCompareList] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");

  useEffect(() => {
    const handleUnitChange = () => {
      const u = localStorage.getItem("unit_system") as "metric" | "imperial";
      if (u) setUnitSystem(u);
    };
    window.addEventListener("unit-system-change", handleUnitChange);
    handleUnitChange();
    return () => window.removeEventListener("unit-system-change", handleUnitChange);
  }, []);

  const formatDims = (dStr: string) => {
    if (unitSystem === "metric") return dStr;
    const wMatch = dStr.match(/W(\d+)/i);
    const hMatch = dStr.match(/H(\d+)/i);
    const dMatch = dStr.match(/D(\d+)/i);
    if (!wMatch || !dMatch) return dStr;
    
    const wIn = Math.round(parseInt(wMatch[1], 10) / 2.54);
    const hIn = hMatch ? Math.round(parseInt(hMatch[1], 10) / 2.54) : null;
    const dIn = Math.round(parseInt(dMatch[1], 10) / 2.54);
    
    return `W${wIn}" ${hIn ? `H${hIn}" ` : ""}D${dIn}"`;
  };

  const formatWeight = (wStr: string) => {
    if (unitSystem === "metric") return wStr;
    const match = wStr.match(/\d+/);
    if (!match) return wStr;
    const kg = parseInt(match[0], 10);
    const lbs = Math.round(kg * 2.20462);
    return `${lbs} lbs`;
  };

  const toggleCompare = (slug: string) => {
    if (compareList.includes(slug)) {
      setCompareList(compareList.filter(s => s !== slug));
    } else {
      if (compareList.length >= 3) {
        alert("Maximum comparison limit is 3 objects.");
        return;
      }
      setCompareList([...compareList, slug]);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (materialFilter === "ALL") return true;
    return p.variants.some((v) => {
      const mat = v.material.toLowerCase();
      if (materialFilter === "WOOD") {
        return mat.includes("oak") || mat.includes("walnut");
      }
      return mat.includes(materialFilter.toLowerCase());
    });
  });

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div className="w-full pt-[8.5rem] md:pt-[12rem] px-page-gutter pb-24" onMouseMove={handleMouseMove}>
      
      {/* Index Page Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-fg/10 pb-8 mb-12 gap-6">
        <div>
          <span className="font-mono text-[1.2rem] uppercase opacity-45">(Collection Objects)</span>
          <h1 className="font-sans text-[4.8rem] md:text-[8rem] font-medium leading-none uppercase mt-2">
            Index
          </h1>
        </div>

        {/* Control Bar: Scale Slider & IMG/TXT Toggles */}
        <div className="flex items-center gap-12 self-end">
          {/* VIEW Slider (Only visible in IMG view mode) */}
          {viewType === "IMG" && (
            <div className="flex items-center gap-4 font-mono text-[1.2rem] uppercase">
              <span className="opacity-45">View:</span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setGridScale(1)} 
                  className={`cursor-pointer hover:opacity-100 ${gridScale === 1 ? "opacity-100 font-bold" : "opacity-40"}`}
                >
                  Col
                </button>
                <div className="w-[8rem] h-[1px] bg-fg/20 relative flex items-center">
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="1"
                    value={gridScale}
                    onChange={(e) => setGridScale(Number(e.target.value))}
                    className="absolute w-full opacity-0 cursor-pointer z-10"
                  />
                  {/* Custom track fill */}
                  <div 
                    className="h-full bg-fg absolute transition-all duration-300"
                    style={{ left: `${((gridScale - 1) / 2) * 100}%`, width: "6px", transform: "translateX(-3px)", height: "6px", borderRadius: "50%" }}
                  />
                </div>
                <button 
                  onClick={() => { setGridScale(3); playPluck(1050); }}
                  onMouseEnter={() => playPluck(850)}
                  data-magnetic
                  className={`cursor-pointer hover:opacity-100 ${gridScale === 3 ? "opacity-100 font-bold" : "opacity-40"}`}
                >
                  Grid
                </button>
              </div>
            </div>
          )}

          {/* IMG/TXT Toggle Buttons */}
          <div className="flex items-center gap-6 font-mono text-[1.2rem]">
            <button
              onClick={() => { setViewType("IMG"); playPluck(1050); }}
              onMouseEnter={() => playPluck(850)}
              data-magnetic
              className={`cursor-pointer border-none bg-transparent py-1 uppercase tracking-wider ${
                viewType === "IMG" ? "border-b border-fg font-bold opacity-100" : "opacity-40 hover:opacity-80"
              }`}
            >
              IMG
            </button>
            <button
              onClick={() => { setViewType("TXT"); playPluck(1050); }}
              onMouseEnter={() => playPluck(850)}
              data-magnetic
              className={`cursor-pointer border-none bg-transparent py-1 uppercase tracking-wider ${
                viewType === "TXT" ? "border-b border-fg font-bold opacity-100" : "opacity-40 hover:opacity-80"
              }`}
            >
              TXT
            </button>
          </div>
        </div>
      </div>

      {/* Material Filters Row */}
      <div className="flex flex-wrap gap-6 font-mono text-[1.1rem] md:text-[1.2rem] uppercase border-b border-fg/10 pb-6 mb-8 select-none">
        <span className="opacity-35 mr-4">Filter:</span>
        {["ALL", "LAVA ROCK", "TRAVERTINE", "WOOD"].map((filter) => (
          <button
            key={filter}
            onClick={() => {
              setMaterialFilter(filter);
              playPluck(1050);
            }}
            onMouseEnter={() => playPluck(850)}
            data-magnetic
            className={`cursor-pointer pb-1 tracking-wider ${
              materialFilter === filter ? "border-b border-fg font-bold opacity-100" : "opacity-40 hover:opacity-80"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* VIEW TYPES RENDERING */}

      {/* 1. TEXT VIEW (Dense Specs Table) */}
      {viewType === "TXT" && (
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left font-sans text-[1.4rem] md:text-[1.6rem] uppercase tracking-wide border-collapse">
            <thead>
              <tr className="border-b border-fg/15 font-mono text-[1.1rem] opacity-40">
                <th className="py-4">No.</th>
                <th className="py-4">Name</th>
                <th className="py-4">Model</th>
                 <th className="py-4">Materials</th>
                <th className="py-4">Dimensions</th>
                <th className="py-4">Weight</th>
                <th className="py-4 text-right">Lead Time</th>
                <th className="py-4 text-right">Compare</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p, idx) => (
                <tr 
                  key={p.slug}
                  className="border-b border-fg/5 hover:bg-fg/5 transition-colors group cursor-pointer"
                >
                  <td className="py-6 font-mono opacity-40">
                    {(idx + 1).toString().padStart(2, "0")}
                  </td>
                  <td className="py-6 font-semibold">
                    <Link href={`/products/${p.slug}`} className="block w-full">
                      {p.title}
                    </Link>
                  </td>
                  <td className="py-6 font-mono opacity-60">{p.model}</td>
                  <td className="py-6 opacity-80">
                    {p.variants.map(v => v.material).join(" / ")}
                  </td>
                  <td className="py-6 font-mono opacity-65">{formatDims(p.dimensions)}</td>
                  <td className="py-6 font-mono opacity-65">{formatWeight(p.variants[0].weight)}</td>
                  <td className="py-6 font-mono opacity-60 text-right">
                    {p.variants[0].leadTime}
                  </td>
                  <td className="py-6 font-mono text-[1.1rem] text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCompare(p.slug);
                        playPluck(1000);
                      }}
                      className={`cursor-pointer border-none bg-transparent uppercase tracking-wider ${
                        compareList.includes(p.slug) ? "font-bold opacity-100 text-fg" : "opacity-35 hover:opacity-100 text-fg"
                      }`}
                    >
                      {compareList.includes(p.slug) ? "[- Selected]" : "[+ Compare]"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. IMAGE VIEW */}
      {viewType === "IMG" && (
        <>
          {/* Dynamic Grid Layout class mappings based on gridScale state */}
          {gridScale === 1 ? (
            /* Single Column List with Hover Reveal Desktop Image */
            <div className="flex flex-col border-t border-fg/10">
              {filteredProducts.map((p, index) => (
                <Link
                  key={p.slug}
                  href={`/products/${p.slug}`}
                  className="flex items-center justify-between py-12 border-b border-fg/10 hover:opacity-50 transition-opacity uppercase tracking-wider relative group"
                  onMouseEnter={() => { setHoveredProductSlug(p.slug); playPluck(850); }}
                  onMouseLeave={() => setHoveredProductSlug(null)}
                  onClick={() => playPluck(1050)}
                  data-magnetic
                >
                  <span className="font-mono text-[1.4rem] opacity-35">
                    {(index + 1).toString().padStart(2, "0")}
                  </span>
                  <span className="font-sans text-[2.4rem] md:text-[3.6rem] font-medium">
                    {p.title}
                  </span>
                  <span className="font-mono text-[1.4rem] opacity-60">
                    {p.model}
                  </span>
                </Link>
              ))}

              {/* Hover-revealed dynamic absolute image card tracking mouse (only on desktop) */}
              {hoveredProductSlug && (
                <div
                  className="fixed pointer-events-none z-50 w-[20rem] aspect-[3/4] overflow-hidden rounded-sm shadow-2xl hidden md:block"
                  style={{
                    left: mousePos.x + 25,
                    top: mousePos.y - 120,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={products.find(p => p.slug === hoveredProductSlug)?.variants[0].imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          ) : gridScale === 2 ? (
            /* Default Grid: 5 Columns */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-y-16 gap-x-8">
              {filteredProducts.map((p) => (
                <div key={p.slug} className="flex flex-col group relative">
                  <Link
                    href={`/products/${p.slug}`}
                    className="flex flex-col cursor-none"
                    data-cursor="Explore"
                  >
                    <div className="w-full aspect-[3/4] overflow-hidden bg-black/5 relative mb-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.variants[0].imageUrl}
                        alt={p.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
                      />
                      <div className="absolute inset-0 bg-black/5 mix-blend-multiply" />
                    </div>
                    <div className="flex justify-between font-sans text-[1.4rem] font-medium uppercase tracking-wide">
                      <span className="opacity-95">{p.title}</span>
                      <span className="opacity-45 font-mono text-[1.1rem]">{p.model}</span>
                    </div>
                  </Link>
                  <button
                    onClick={() => {
                      toggleCompare(p.slug);
                      playPluck(1000);
                    }}
                    className="mt-2 font-mono text-[1rem] uppercase tracking-wider text-left border-none bg-transparent p-0 cursor-pointer self-start text-fg opacity-35 hover:opacity-100 transition-opacity print:hidden"
                  >
                    {compareList.includes(p.slug) ? "[- Compare]" : "[+ Compare]"}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            /* Small Grid: 4 Columns */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-y-16 gap-x-12">
              {filteredProducts.map((p) => (
                <div key={p.slug} className="flex flex-col group relative">
                  <Link
                    href={`/products/${p.slug}`}
                    className="flex flex-col cursor-none"
                    data-cursor="Explore"
                  >
                    <div className="w-full aspect-[3/4] overflow-hidden bg-black/5 relative mb-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.variants[0].imageUrl}
                        alt={p.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
                      />
                      <div className="absolute inset-0 bg-black/5 mix-blend-multiply" />
                    </div>
                    <div className="flex justify-between font-sans text-[1.4rem] font-medium uppercase tracking-wide">
                      <span className="opacity-95">{p.title}</span>
                      <span className="opacity-45 font-mono text-[1.1rem]">{p.model}</span>
                    </div>
                  </Link>
                  <button
                    onClick={() => {
                      toggleCompare(p.slug);
                      playPluck(1000);
                    }}
                    className="mt-2 font-mono text-[1rem] uppercase tracking-wider text-left border-none bg-transparent p-0 cursor-pointer self-start text-fg opacity-35 hover:opacity-100 transition-opacity print:hidden"
                  >
                    {compareList.includes(p.slug) ? "[- Compare]" : "[+ Compare]"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* NEW SECTION: Technical Specification Guide & Custom Commissions */}
      <section className="mt-32 pt-16 border-t border-fg/10 grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-12">
        <div>
          <span className="font-mono text-[1.2rem] uppercase opacity-40">(Specifications & Customization)</span>
          <h3 className="font-sans text-[2.4rem] font-medium uppercase mt-2">Index Guidelines</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 font-sans">
          <div>
            <h4 className="text-[1.6rem] font-semibold uppercase tracking-wider">(Custom Commissions)</h4>
            <p className="text-[1.4rem] opacity-75 mt-4 leading-relaxed uppercase">
              All objects in the collection can be custom-scaled and produced in bespoke sizes to meet specific spatial needs. Structural drawings (CAD/3D) are provided for project coordination.
            </p>
          </div>
          <div>
            <h4 className="text-[1.6rem] font-semibold uppercase tracking-wider">(Alternative Stones)</h4>
            <p className="text-[1.4rem] opacity-75 mt-4 leading-relaxed uppercase">
              In addition to our standard volcanic basalt and travertine, pieces can be carved from Calacatta Viola, Rosa Morada timber, or custom marble selections depending on quarry availability.
            </p>
          </div>
          <div>
            <h4 className="text-[1.6rem] font-semibold uppercase tracking-wider">(Crating & Logistics)</h4>
            <p className="text-[1.4rem] opacity-75 mt-4 leading-relaxed uppercase">
              Due to the heavy weight of solid stone carvings, all shipments are packed in custom wooden crates. Freight shipping is arranged globally with professional fine art handling partners.
            </p>
          </div>
          <div>
            <h4 className="text-[1.6rem] font-semibold uppercase tracking-wider">(Lead Times & Orders)</h4>
            <p className="text-[1.4rem] opacity-75 mt-4 leading-relaxed uppercase">
              Standard lead time is 8 to 12 weeks from deposit, depending on the complexity of the hand carving and sourcing coordinates. Trade accounts can request quotes via our contact form.
            </p>
          </div>
        </div>
      </section>

      <CompareDrawer
        compareList={compareList}
        onRemove={(slug) => setCompareList(compareList.filter(s => s !== slug))}
        onClear={() => { setCompareList([]); setCompareOpen(false); }}
        isOpen={compareOpen}
        onToggle={() => setCompareOpen(!compareOpen)}
      />
    </div>
  );
}
