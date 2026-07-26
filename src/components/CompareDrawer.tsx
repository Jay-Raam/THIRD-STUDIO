"use client";

import Link from "next/link";
import { playPluck } from "@/utils/haptics";
import productsData from "@/data/products.json";

interface CompareDrawerProps {
  compareList: string[];
  onRemove: (slug: string) => void;
  onClear: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function CompareDrawer({
  compareList,
  onRemove,
  onClear,
  isOpen,
  onToggle,
}: CompareDrawerProps) {
  const products = productsData.products;
  const comparedProducts = products.filter((p) => compareList.includes(p.slug));

  if (compareList.length === 0) return null;

  return (
    <>
      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 w-full z-[105] px-page-gutter py-6 bg-bg border-t border-fg/10 flex justify-between items-center print:hidden">
        <div className="flex items-center gap-6 font-mono text-[1.2rem] md:text-[1.4rem] uppercase">
          <span className="opacity-45">Compare Deck:</span>
          <span className="font-bold">{compareList.length} / 3 Objects</span>
        </div>
        
        <div className="flex gap-6 font-mono text-[1.2rem] md:text-[1.4rem] uppercase">
          <button
            onClick={() => {
              onClear();
              playPluck(900);
            }}
            className="opacity-40 hover:opacity-100 transition-opacity cursor-pointer border-none bg-transparent py-1 px-3 uppercase tracking-wider"
          >
            Clear All
          </button>
          
          <button
            onClick={() => {
              onToggle();
              playPluck(1100);
            }}
            className="border border-fg py-2 px-6 hover:bg-fg hover:text-bg transition-colors cursor-pointer uppercase tracking-wider font-semibold"
          >
            {isOpen ? "Close Specs" : "Compare Specs"}
          </button>
        </div>
      </div>

      {/* Slide-Up Comparison Overlay Sheet */}
      {isOpen && (
        <div className="fixed inset-0 z-[104] bg-bg/95 backdrop-blur-md flex flex-col justify-end p-page-gutter pb-32 animate-slide-up print:bg-white print:backdrop-none print:relative print:p-0 print:z-0">
          <div className="w-full max-w-[120rem] mx-auto overflow-y-auto max-h-[80vh] pr-4">
            <h2 className="font-sans text-[3.2rem] md:text-[4.8rem] uppercase font-semibold mb-12 border-b border-fg/10 pb-6 print:hidden">
              Object Comparison Matrix
            </h2>
            
            <div className="grid grid-cols-4 gap-8 font-sans uppercase">
              {/* Row Names Column */}
              <div className="flex flex-col gap-8 text-[1.2rem] md:text-[1.4rem] font-mono opacity-35 py-24 border-r border-fg/5">
                <div className="h-[12rem] flex items-end">Image</div>
                <div className="h-[4rem] flex items-center">Name</div>
                <div className="h-[4rem] flex items-center">Model</div>
                <div className="h-[6rem] flex items-center">Dimensions</div>
                <div className="h-[4rem] flex items-center">Materials</div>
                <div className="h-[4rem] flex items-center">Est. Weight</div>
                <div className="h-[4rem] flex items-center">Lead Time</div>
                <div className="h-[4rem] flex items-center">Action</div>
              </div>

              {/* Compared Product Columns */}
              {comparedProducts.map((p) => {
                const primaryVariant = p.variants[0];
                return (
                  <div key={p.slug} className="col-span-1 flex flex-col gap-8 text-[1.3rem] md:text-[1.6rem] py-24">
                    {/* Image */}
                    <div className="h-[12rem] relative bg-black/5 rounded-sm overflow-hidden aspect-[3/4]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={primaryVariant.imageUrl}
                        alt={p.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Title */}
                    <div className="h-[4rem] flex items-center font-semibold">
                      <Link
                        href={`/products/${p.slug}`}
                        onClick={onToggle}
                        className="hover:opacity-60 transition-opacity"
                      >
                        {p.title}
                      </Link>
                    </div>

                    {/* Model */}
                    <div className="h-[4rem] flex items-center font-mono opacity-65">{p.model}</div>

                    {/* Dimensions */}
                    <div className="h-[6rem] flex items-center font-mono opacity-65 leading-tight">{p.dimensions}</div>

                    {/* Materials */}
                    <div className="h-[4rem] flex items-center opacity-85 text-[1.2rem]">
                      {p.variants.map((v) => v.material).join(" / ")}
                    </div>

                    {/* Weight */}
                    <div className="h-[4rem] flex items-center font-mono opacity-65">{primaryVariant.weight}</div>

                    {/* Lead Time */}
                    <div className="h-[4rem] flex items-center font-mono opacity-65">{primaryVariant.leadTime}</div>

                    {/* Action */}
                    <div className="h-[4rem] flex items-center print:hidden">
                      <button
                        onClick={() => {
                          onRemove(p.slug);
                          playPluck(850);
                        }}
                        className="font-mono text-[1.1rem] text-red-500/80 hover:text-red-500 uppercase cursor-pointer border-none bg-transparent p-0 tracking-wider"
                      >
                        [ Remove ]
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Empty placeholder column if fewer than 3 products */}
              {Array.from({ length: 3 - comparedProducts.length }).map((_, idx) => (
                <div
                  key={idx}
                  className="col-span-1 flex items-center justify-center border border-dashed border-fg/10 rounded-sm py-24 min-h-[40rem] opacity-25 font-mono text-[1.2rem] text-center select-none print:hidden"
                >
                  Empty Slot
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
