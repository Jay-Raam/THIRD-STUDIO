"use client";

import { useState } from "react";
import Link from "next/link";
import productsData from "@/data/products.json";
import ThreeStoneViewer from "@/components/ThreeStoneViewer";
import { playPluck } from "@/utils/haptics";

interface ModelViewerPageProps {
  params: {
    slug: string; // e.g. "007-lounge-chair.usdz"
  };
}

export default function ModelViewerPage({ params }: ModelViewerPageProps) {
  const filename = params.slug;
  const productSlug = filename.replace(".usdz", "");

  // Find product details
  const product = productsData.products.find((p) => p.slug === productSlug);

  // 3D parameters state
  const [noiseScale, setNoiseScale] = useState(0.08);
  const [lightAngle, setLightAngle] = useState(45);

  if (!product) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col justify-between p-8 font-mono select-none">
        <div className="flex-1 flex flex-col items-center justify-center gap-6">
          <span className="text-red-500 uppercase tracking-widest text-[1rem]">(ERROR CODE)</span>
          <h1 className="text-[4rem] font-bold tracking-tighter uppercase text-center leading-none">
            404: LOST OBJECT
          </h1>
          <div className="border border-white/20 p-8 w-full max-w-md aspect-[3/4] flex items-center justify-center bg-white/5">
            <span className="text-[1.2rem] opacity-50 uppercase text-center">Object Not Found</span>
          </div>
          <Link href="/products" className="border border-white uppercase px-6 py-3 hover:bg-white hover:text-black transition-colors text-[1.1rem]">
            Return to Index
          </Link>
        </div>
      </div>
    );
  }

  // Get first variant details
  const activeVariant = product.variants[0] || { material: "Travertine", weight: "90kg" };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between font-mono relative overflow-hidden select-none">
      {/* Main Fullscreen Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 lg:p-12 relative z-10 items-stretch mt-16">

        {/* Left Specification Column (Col Span 3) */}
        <div className="lg:col-span-3 flex flex-col justify-between border border-white/10 p-6 bg-black/60 backdrop-blur-md relative">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-[0.9rem] opacity-50 uppercase">(METADATA SYNOPSIS)</span>
              <h2 className="text-[2rem] font-bold tracking-tight uppercase leading-none border-b border-white/15 pb-4">
                {product.title.replace("_", " ")}
              </h2>
            </div>

            <div className="flex flex-col gap-4 text-[1.1rem]">
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="opacity-50 uppercase">REFERENCE</span>
                <span className="font-bold">{product.model || "M_00X"}</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="opacity-50 uppercase">ORIGIN</span>
                <span className="font-bold">{product.placeOfOrigin || "Mexico"}</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="opacity-50 uppercase">MATERIAL</span>
                <span className="font-bold">{activeVariant.material}</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="opacity-50 uppercase">DIMENSIONS</span>
                <span className="font-bold text-right max-w-[60%]">{product.dimensions}</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-2">
                <span className="opacity-50 uppercase">WEIGHT</span>
                <span className="font-bold">{activeVariant.weight}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
              <span className="text-[0.9rem] opacity-50 uppercase">(ARCHIVAL DESCRIPTION)</span>
              <p className="text-[1.05rem] leading-relaxed opacity-75 text-justify">
                {product.description}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 mt-6 flex flex-col gap-2">
            <span className="text-[0.85rem] opacity-40 uppercase">(FILE INFO)</span>
            <span className="text-[1rem] break-all">{filename}</span>
            <span className="text-[0.9rem] opacity-60">MIME: model/usd-zipped (10.2 MB)</span>
          </div>
        </div>

        {/* Center 3D Interactive Room (Col Span 6) */}
        <div className="lg:col-span-6 border border-white/15 bg-neutral-900/40 relative aspect-square lg:aspect-auto flex items-center justify-center overflow-hidden group">

          {/* CRT scanline overlays */}
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0)_50%,rgba(255,255,255,0.08)_50%)] bg-[size:100%_4px] pointer-events-none z-[1]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/30 pointer-events-none z-[1]" />

          <div className="w-full h-full relative">
            <ThreeStoneViewer material={activeVariant.material} noiseScale={noiseScale} lightAngle={lightAngle} />

            {/* HUD Status tags */}
            <div className="absolute top-6 left-6 font-mono text-[1rem] uppercase tracking-wider flex items-center gap-2 select-none z-10">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="opacity-70">INTERACTIVE VIEWPORT [ACTIVE]</span>
            </div>
          </div>
        </div>

        {/* Right Controls and Actions Panel (Col Span 3) */}
        <div className="lg:col-span-3 flex flex-col justify-between border border-white/10 p-6 bg-black/60 backdrop-blur-md relative">

          {/* WebGL Tuning Options */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-[0.9rem] opacity-50 uppercase">(RENDER CONTROLS)</span>
              <h3 className="text-[1.3rem] font-bold tracking-tight uppercase border-b border-white/15 pb-2">
                Viewport Shader
              </h3>
            </div>

            <div className="flex flex-col gap-6 font-mono text-[1.1rem]">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center opacity-65 select-none">
                  <span>Texture Scale</span>
                  <span className="font-bold">{(noiseScale * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.00"
                  max="0.25"
                  step="0.01"
                  value={noiseScale}
                  onChange={(e) => {
                    setNoiseScale(parseFloat(e.target.value));
                    playPluck(800 + parseFloat(e.target.value) * 1000);
                  }}
                  className="w-full accent-white h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <div className="flex justify-between items-center opacity-65 select-none">
                  <span>Light Angle</span>
                  <span className="font-bold">{lightAngle}°</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="5"
                  value={lightAngle}
                  onChange={(e) => {
                    setLightAngle(parseInt(e.target.value, 10));
                    playPluck(900 + parseInt(e.target.value, 10) * 0.5);
                  }}
                  className="w-full accent-white h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Action Links */}
          <div className="flex flex-col gap-4 mt-8 font-mono">
            <p
              onClick={() => playPluck(1200)}
              className="w-full bg-white text-black text-center font-bold uppercase tracking-wider py-4 hover:bg-neutral-200 transition-colors text-[1.1rem] block rounded-sm shadow-sm"
            >
              Quick Look AR View
            </p>

            <Link
              href={`/products/${productSlug}`}
              onClick={() => playPluck(900)}
              className="w-full opacity-60 hover:opacity-100 transition-opacity text-center font-bold uppercase tracking-wider py-2 text-[1rem] block border border-transparent hover:border-white/10"
            >
              ← Back to Details Page
            </Link>
          </div>

        </div>

      </div>

      {/* Footer credits bar */}
      <div className="w-full p-6 lg:px-12 border-t border-white/10 text-white/40 flex justify-between items-center text-[0.95rem]">
        <span>© THIRD STUDIO COLLECTION</span>
        <span>GEOLOGICAL SUBDIVISION DEPOT</span>
      </div>
    </div>
  );
}
