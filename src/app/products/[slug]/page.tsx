"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import productsData from "@/data/products.json";
import ThreeStoneViewer from "@/components/ThreeStoneViewer";
import { playPluck } from "@/utils/haptics";

interface Variant {
  material: string;
  leadTime: string;
  weight: string;
  imageUrl: string;
}

interface Product {
  title: string;
  slug: string;
  model: string;
  description: string;
  dimensions: string;
  placeOfOrigin: string;
  id: string;
  imageOrientation: string;
  variants: Variant[];
  lifestyleImages: string[];
  nextProductSlug: string;
  productionBlock?: {
    title: string;
    smallImageUrl: string;
    largeImageUrl: string;
  } | null;
  standaloneBlock?: {
    imageUrl: string;
    mediaType: string;
    videoUrlDesktop?: string;
    videoUrlMobile?: string;
  } | null;
}

export default function ProductDetail() {
  const products = productsData.products;
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const product = products.find((p) => p.slug === slug) as Product | undefined;

  // Variant States
  const [activeVariantIndex, setActiveVariantIndex] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"2D" | "3D">("2D");
  const [shippingRegion, setShippingRegion] = useState("US_MX");
  const [noiseScale, setNoiseScale] = useState(0.08);
  const [customW, setCustomW] = useState(100);
  const [customH, setCustomH] = useState(80);
  const [customD, setCustomD] = useState(50);
  const [lightAngle, setLightAngle] = useState(45);

  // Unit and Currency System states
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");

  // CAD Gate verification state
  const [cadVerified, setCadVerified] = useState(false);
  const [cadModalOpen, setCadModalOpen] = useState(false);
  const [pendingDownloadUrl, setPendingDownloadUrl] = useState<string | null>(null);

  // Monogram customizer
  const [monogram, setMonogram] = useState("");

  // Care Stain Simulator
  const [spillType, setSpillType] = useState<"wine" | "oil" | "espresso">("wine");
  const [sealerOption, setSealerOption] = useState<"raw" | "sealed">("raw");

  // Patina Age timeline
  const [patinaAge, setPatinaAge] = useState<number>(0);

  // Serial verification certificate registry
  const [serialQuery, setSerialQuery] = useState("");
  const [serialResult, setSerialResult] = useState<any | null>(null);

  // Elevator logistics inputs
  const [doorWidthInput, setDoorWidthInput] = useState("");
  const [elevatorCapacityInput, setElevatorCapacityInput] = useState("");

  // Swatch request state
  const [sampleRequested, setSampleRequested] = useState(false);

  useEffect(() => {
    // Reset states on product changes
    setActiveVariantIndex(0);
    setActiveImageIndex(0);
    setGalleryOpen(false);
    setViewMode("2D");
    setShippingRegion("US_MX");
    setNoiseScale(0.08);
    setLightAngle(45);
    setMonogram("");
    setSpillType("wine");
    setSealerOption("raw");
    setPatinaAge(0);
    setSerialQuery("");
    setSerialResult(null);
    setDoorWidthInput("");
    setElevatorCapacityInput("");
    setSampleRequested(false);

    if (product) {
      const w = parseInt(product.dimensions.match(/W(\d+)/i)?.[1] || "100", 10);
      const h = parseInt(product.dimensions.match(/H(\d+)/i)?.[1] || "80", 10);
      const d = parseInt(product.dimensions.match(/D(\d+)/i)?.[1] || "50", 10);
      setCustomW(w);
      setCustomH(h);
      setCustomD(d);
    }

    const savedCad = localStorage.getItem("cad_verified");
    if (savedCad === "true") setCadVerified(true);

    const handleUnitChange = () => {
      const u = localStorage.getItem("unit_system") as "metric" | "imperial";
      if (u) setUnitSystem(u);
    };

    window.addEventListener("unit-system-change", handleUnitChange);
    handleUnitChange();

    return () => {
      window.removeEventListener("unit-system-change", handleUnitChange);
    };
  }, [slug, product]);

  if (!product) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center font-sans">
        <h2 className="text-[2rem] font-bold">Object Not Found</h2>
        <Link href="/products" className="mt-4 font-mono text-[1.4rem] underline">
          Back to Index
        </Link>
      </div>
    );
  }

  const activeVariant = product.variants[activeVariantIndex];

  // Base dimensions parsing
  const baseW = parseInt(product.dimensions.match(/W(\d+)/i)?.[1] || "100", 10);
  const baseH = parseInt(product.dimensions.match(/H(\d+)/i)?.[1] || "80", 10);
  const baseD = parseInt(product.dimensions.match(/D(\d+)/i)?.[1] || "50", 10);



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

  const formatWeightVal = (wStr: string) => {
    if (unitSystem === "metric") return wStr;
    const match = wStr.match(/\d+/);
    if (!match) return wStr;
    const kg = parseInt(match[0], 10);
    const lbs = Math.round(kg * 2.20462);
    return `${lbs} lbs`;
  };

  const handleUnlockDownloads = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const firm = data.get("firm");
    const email = data.get("email");
    if (!firm || !email) return;

    setCadVerified(true);
    localStorage.setItem("cad_verified", "true");
    setCadModalOpen(false);
    playPluck(1200);

    if (pendingDownloadUrl) {
      window.open(pendingDownloadUrl, "_blank");
      setPendingDownloadUrl(null);
    }
  };

  const playAcousticChirp = () => {
    if (typeof window === "undefined") return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.35, ctx.currentTime);
      
      const isStone = activeVariant.material.toLowerCase().includes("travertine") || 
                      activeVariant.material.toLowerCase().includes("basalt") || 
                      activeVariant.material.toLowerCase().includes("rock");
      const decayTime = isStone ? 0.65 : 2.10;
      
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + decayTime);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + decayTime + 0.1);
      playPluck(1200);
    } catch (e) {}
  };

  const handleCadClick = (e: React.MouseEvent, url: string) => {
    if (!cadVerified) {
      e.preventDefault();
      setPendingDownloadUrl(url);
      setCadModalOpen(true);
      playPluck(900);
    }
  };

  // Helper Math for Logistics
  const parseWeight = (wStr: string): number => {
    const match = wStr.match(/\d+/);
    return match ? parseInt(match[0], 10) : 100;
  };
  const baseWeightNum = parseWeight(activeVariant.weight);
  const cratedWeightNum = Math.round(baseWeightNum * 1.15 + 35);
  const cratedWeight = `${cratedWeightNum} kg / ${Math.round(cratedWeightNum * 2.20462)} lbs`;

  const parseDims = (dStr: string) => {
    const wMatch = dStr.match(/W(\d+)/i);
    const hMatch = dStr.match(/H(\d+)/i);
    const dMatch = dStr.match(/D(\d+)/i);
    const w = wMatch ? parseInt(wMatch[1], 10) + 12 : 120;
    const h = hMatch ? parseInt(hMatch[1], 10) + 12 : 90;
    const d = dMatch ? parseInt(dMatch[1], 10) + 12 : 50;
    return `W${w} H${h} D${d}cm`;
  };
  const cratedDims = parseDims(product.dimensions);

  // Region parameters mapping
  const shippingInfoMap: Record<string, { time: string, method: string }> = {
    US_MX: { time: "2-3 Weeks", method: "Ground Freight" },
    US_EAST: { time: "3-4 Weeks", method: "Ground Freight" },
    US_WEST: { time: "3-4 Weeks", method: "Ground Freight" },
    EU: { time: "5-6 Weeks", method: "Ocean Cargo" },
    ASIA: { time: "7-8 Weeks", method: "Ocean Cargo" }
  };
  const activeShipping = shippingInfoMap[shippingRegion] || shippingInfoMap.US_MX;
  
  // Combine variant images and lifestyle images for a full lightbox gallery
  const allGalleryImages = [
    ...product.variants.map((v) => v.imageUrl),
    ...product.lifestyleImages,
  ];

  // Next product calculation
  const nextProduct = products.find((p) => p.slug === product.nextProductSlug) || products[0];

  return (
    <div className="w-full pt-[8.5rem] md:pt-[12rem] flex flex-col pb-0">
      
      {/* 1. Hero Content Section */}
      <section className="px-page-gutter grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-[10rem] pb-24 border-b border-fg/10">
        
        {/* Left Info Panel */}
        <div className="flex flex-col justify-between">
          <div>
            {/* Title & Model */}
            <div className="flex justify-between items-baseline mb-8 flex-wrap gap-4 border-b border-fg/10 pb-6">
              <h1 className="font-sans text-[3.6rem] md:text-[6rem] font-medium uppercase leading-none">
                {product.title}
              </h1>
              <div className="flex flex-col items-end">
                <span className="font-mono text-[1.4rem] opacity-45">{product.model}</span>
              </div>
            </div>

            {/* Description */}
            <p className="font-sans text-[1.6rem] md:text-[1.8rem] leading-[1.6] opacity-80 mb-12 max-w-[50rem]">
              {product.description}
            </p>

            {/* Materials Dropdown Selector */}
            <div className="relative mb-12 max-w-[36rem] z-30">
              <span className="font-mono text-[1.1rem] opacity-40 uppercase block mb-2">
                (Select Finish)
              </span>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="w-full flex items-center justify-between border border-fg py-4 px-6 font-mono text-[1.3rem] uppercase hover:bg-fg hover:text-bg transition-all cursor-pointer"
              >
                <span>{activeVariant.material}</span>
                <span className="text-[1rem] opacity-60">{dropdownOpen ? "▲" : "▼"}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute top-full left-0 w-full bg-bg border border-fg border-t-0 flex flex-col z-40">
                  {product.variants.map((v, index) => (
                    <button
                      key={v.material}
                      onClick={() => {
                        setActiveVariantIndex(index);
                        setDropdownOpen(false);
                      }}
                      className={`w-full text-left py-4 px-6 font-mono text-[1.3rem] uppercase hover:bg-fg hover:text-bg transition-colors border-b border-fg/5 last:border-0 cursor-pointer ${
                        index === activeVariantIndex ? "font-bold bg-fg/5" : ""
                      }`}
                    >
                      {v.material}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Technical Specs List */}
          <div className="grid grid-cols-2 gap-y-8 gap-x-6 border-t border-fg/10 pt-8 font-sans text-[1.4rem] uppercase">
            <div>
              <span className="font-mono text-[1.1rem] opacity-40 block mb-1">(Dimensions)</span>
              <span className="font-mono font-medium opacity-85">{formatDims(product.dimensions)}</span>
            </div>
            <div>
              <span className="font-mono text-[1.1rem] opacity-40 block mb-1">(Weight)</span>
              <span className="font-mono font-medium opacity-85">{formatWeightVal(activeVariant.weight)}</span>
            </div>
            <div>
              <span className="font-mono text-[1.1rem] opacity-40 block mb-1">(Lead Time)</span>
              <span className="font-mono font-medium opacity-85">{activeVariant.leadTime}</span>
            </div>
            <div>
              <span className="font-mono text-[1.1rem] opacity-40 block mb-1">(Origin)</span>
              <span className="font-medium opacity-85">{product.placeOfOrigin}</span>
            </div>
          </div>

          {/* CAD/BIM Download Console */}
          <div className="mt-8 border-t border-fg/10 pt-8 print:hidden">
            <span className="font-mono text-[1.1rem] opacity-40 block mb-4 uppercase">(CAD & BIM Downloads)</span>
            <div className="grid grid-cols-3 gap-4 font-mono text-[1.1rem]">
              <a
                href={cadVerified ? `/assets/cad/${product.slug}_2d.dwg` : "#"}
                onClick={(e) => {
                  handleCadClick(e, `/assets/cad/${product.slug}_2d.dwg`);
                  if (cadVerified) playPluck(1050);
                }}
                className="border border-fg/15 hover:border-fg p-3 text-center uppercase tracking-wider transition-colors hover:bg-fg/5"
                title="Download 2D DWG block"
              >
                .DWG (2D)
              </a>
              <a
                href={cadVerified ? `/assets/cad/${product.slug}_3d.rfa` : "#"}
                onClick={(e) => {
                  handleCadClick(e, `/assets/cad/${product.slug}_3d.rfa`);
                  if (cadVerified) playPluck(1050);
                }}
                className="border border-fg/15 hover:border-fg p-3 text-center uppercase tracking-wider transition-colors hover:bg-fg/5"
                title="Download Revit family model"
              >
                .RFA (BIM)
              </a>
              <a
                href={cadVerified ? `/assets/cad/${product.slug}_3d.obj` : "#"}
                onClick={(e) => {
                  handleCadClick(e, `/assets/cad/${product.slug}_3d.obj`);
                  if (cadVerified) playPluck(1050);
                }}
                className="border border-fg/15 hover:border-fg p-3 text-center uppercase tracking-wider transition-colors hover:bg-fg/5"
                title="Download OBJ mesh model"
              >
                .OBJ (3D)
              </a>
            </div>
          </div>

          {/* Interactive Logistics Crate & Freight Calculator */}
          <div className="mt-12 border-t border-fg/10 pt-8 print:hidden">
            <span className="font-mono text-[1.1rem] opacity-40 uppercase block mb-4">
              (Freight & Logistics Calculator)
            </span>
            <div className="flex flex-col gap-4 font-sans text-[1.3rem]">
              <div className="flex justify-between items-center">
                <span className="opacity-60">Destination:</span>
                <select
                  value={shippingRegion}
                  onChange={(e) => {
                    setShippingRegion(e.target.value);
                    playPluck(1050);
                  }}
                  className="bg-transparent border border-fg/20 px-3 py-2 font-mono uppercase tracking-wider text-[1.2rem] focus:outline-none cursor-pointer"
                >
                  <option value="US_MX" className="bg-bg text-fg">Mexico / US Border</option>
                  <option value="US_EAST" className="bg-bg text-fg">US East Coast</option>
                  <option value="US_WEST" className="bg-bg text-fg">US West Coast</option>
                  <option value="EU" className="bg-bg text-fg">Europe / UK</option>
                  <option value="ASIA" className="bg-bg text-fg">Asia / Oceania</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-2 font-mono text-[1.2rem] border-t border-fg/5 pt-4">
                <div>
                  <span className="opacity-40 block mb-1">Crated Dims</span>
                  <span className="opacity-90">{cratedDims}</span>
                </div>
                <div>
                  <span className="opacity-40 block mb-1">Crated Weight</span>
                  <span className="opacity-90">{cratedWeight}</span>
                </div>
                <div>
                  <span className="opacity-40 block mb-1">Transit Time</span>
                  <span className="opacity-90">{activeShipping.time}</span>
                </div>
                <div>
                  <span className="opacity-40 block mb-1">Method</span>
                  <span className="opacity-90">{activeShipping.method}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bespoke Dimension Proposal Wizard */}
          <div className="mt-12 border-t border-fg/10 pt-8 print:hidden">
            <span className="font-mono text-[1.1rem] opacity-40 block mb-4 uppercase">(Bespoke Commission Wizard)</span>
            
            <div className="flex flex-col gap-6 font-mono text-[1.2rem] bg-black/[0.005] border border-fg/5 p-6 rounded-sm">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between">
                  <span className="opacity-55">Width (Custom)</span>
                  <span className="font-bold">
                    {unitSystem === "metric" ? `${customW}cm` : `${Math.round(customW / 2.54)}"`}
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.round(baseW * 0.7)}
                  max={Math.round(baseW * 1.3)}
                  value={customW}
                  onChange={(e) => {
                    setCustomW(parseInt(e.target.value, 10));
                    playPluck(850 + parseInt(e.target.value, 10));
                  }}
                  className="w-full accent-fg h-1 bg-fg/10 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-2 border-t border-fg/5 pt-4">
                <div className="flex justify-between">
                  <span className="opacity-55">Height (Custom)</span>
                  <span className="font-bold">
                    {unitSystem === "metric" ? `${customH}cm` : `${Math.round(customH / 2.54)}"`}
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.round(baseH * 0.7)}
                  max={Math.round(baseH * 1.3)}
                  value={customH}
                  onChange={(e) => {
                    setCustomH(parseInt(e.target.value, 10));
                    playPluck(850 + parseInt(e.target.value, 10));
                  }}
                  className="w-full accent-fg h-1 bg-fg/10 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-2 border-t border-fg/5 pt-4">
                <div className="flex justify-between">
                  <span className="opacity-55">Depth (Custom)</span>
                  <span className="font-bold">
                    {unitSystem === "metric" ? `${customD}cm` : `${Math.round(customD / 2.54)}"`}
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.round(baseD * 0.7)}
                  max={Math.round(baseD * 1.3)}
                  value={customD}
                  onChange={(e) => {
                    setCustomD(parseInt(e.target.value, 10));
                    playPluck(850 + parseInt(e.target.value, 10));
                  }}
                  className="w-full accent-fg h-1 bg-fg/10 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-2 border-t border-fg/5 pt-4">
                <span className="opacity-55">Custom Monogram / Engraving</span>
                <input
                  type="text"
                  maxLength={12}
                  placeholder="e.g. J.R. 2026 (Max 12 chars)"
                  value={monogram}
                  onChange={(e) => {
                    setMonogram(e.target.value);
                    playPluck(950);
                  }}
                  className="bg-transparent border border-fg/20 p-3 font-mono text-[1.2rem] text-fg uppercase focus:border-fg outline-none rounded-sm"
                />
              </div>

              <a
                href={`mailto:commissions@thirdstudio.design?subject=Bespoke Commission: ${product.title}&body=Hello Third Studio,%0D%0A%0D%0AI would like to request a bespoke commission quote for the following object:%0D%0A%0D%0AObject: ${product.title}%0D%0AModel: ${product.model}%0D%0AFinish: ${activeVariant.material}%0D%0A%0D%0ARequested Custom Dimensions:%0D%0AWidth: ${customW} cm (${Math.round(customW / 2.54)} in) (Base: ${baseW} cm)%0D%0AHeight: ${customH} cm (${Math.round(customH / 2.54)} in) (Base: ${baseH} cm)%0D%0ADepth: ${customD} cm (${Math.round(customD / 2.54)} in) (Base: ${baseD} cm)${monogram ? `%0D%0AMonogram Engraving: ${monogram}` : ""}%0D%0A%0D%0AShipping Region: ${shippingRegion}%0D%0A%0D%0APlease let me know estimated pricing and trade lead times.%0D%0A%0D%0AWith regards,`}
                onClick={() => playPluck(1200)}
                className="border border-fg py-3 px-4 font-mono text-[1.1rem] text-center uppercase hover:bg-fg hover:text-bg transition-all mt-2 cursor-pointer font-bold tracking-wider"
              >
                Send Commission Request ↗
              </a>
            </div>
          </div>
          
          {/* Action Triggers: print catalog and AR quick look anchors */}
          <div className="mt-12 flex flex-col sm:flex-row gap-4 print:hidden">
            <button
              onClick={() => window.print()}
              className="border border-fg/20 py-4 px-6 font-mono text-[1.2rem] uppercase hover:bg-fg hover:text-bg transition-colors cursor-pointer flex-1 text-center"
            >
              Download Spec Sheet ↗
            </button>
            <a
              href={`/assets/models/${product.slug}.usdz`}
              rel="ar"
              onClick={() => playPluck(1200)}
              className="border border-fg/20 py-4 px-6 font-mono text-[1.2rem] uppercase hover:bg-fg hover:text-bg transition-colors cursor-pointer flex-1 text-center flex items-center justify-center"
            >
              View in AR Space ↗
            </a>
          </div>
        </div>

        {/* Right Active Variant Image / 3D WebGL Canvas */}
        <div className="w-full flex flex-col gap-4 print:hidden">
          <div className="flex gap-6 font-mono text-[1.2rem] self-end uppercase">
            <button
              onClick={() => setViewMode("2D")}
              className={`cursor-pointer pb-1 ${
                viewMode === "2D" ? "border-b border-fg font-bold opacity-100" : "opacity-40 hover:opacity-80"
              }`}
            >
              2D / Image
            </button>
            <button
              onClick={() => setViewMode("3D")}
              className={`cursor-pointer pb-1 ${
                viewMode === "3D" ? "border-b border-fg font-bold opacity-100" : "opacity-40 hover:opacity-80"
              }`}
            >
              3D / Orbit
            </button>
          </div>

          <div className="w-full aspect-[3/4] overflow-hidden bg-black/5 relative">
            {viewMode === "3D" ? (
              <div className="w-full h-full relative">
                <ThreeStoneViewer material={activeVariant.material} noiseScale={noiseScale} lightAngle={lightAngle} />
                
                {/* 3D Real-time Vertex Noise Texture & Light Customizer Slider overlay */}
                <div className="absolute top-4 right-4 bg-bg/90 backdrop-blur-md border border-fg/10 p-5 font-mono text-[1.1rem] uppercase tracking-wider rounded-sm flex flex-col gap-4 z-10 w-[22rem] pointer-events-auto">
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
                      className="w-full accent-fg h-1 bg-fg/10 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-2 border-t border-fg/10 pt-4">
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
                      className="w-full accent-fg h-1 bg-fg/10 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div 
                className="w-full h-full cursor-none relative block"
                onClick={() => setGalleryOpen(true)}
                data-cursor="Dbl-Click to Expand"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeVariant.imageUrl}
                  alt={activeVariant.material}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-103"
                />
                <div className="absolute inset-0 bg-black/5 mix-blend-multiply pointer-events-none" />
              </div>
            )}
          </div>
        </div>

        {/* Print-only layout container */}
        <div className="hidden print:block w-full aspect-[3/4] overflow-hidden border border-fg/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={activeVariant.imageUrl} 
            alt={activeVariant.material} 
            className="w-full h-full object-cover" 
          />
        </div>
      </section>

      {/* 2. Production Section (Staggered small + large block) */}
      {product.productionBlock && (
        <section className="py-24 px-page-gutter border-b border-fg/10 flex flex-col md:flex-row gap-12 items-center bg-black/[0.01]">
          <div className="w-full md:w-[35%] aspect-[3/4] overflow-hidden bg-black/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.productionBlock.smallImageUrl}
              alt="Production Small"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="w-full md:w-[55%] aspect-[4/3] overflow-hidden bg-black/5 md:ml-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.productionBlock.largeImageUrl}
              alt="Production Large"
              className="w-full h-full object-cover"
            />
          </div>
        </section>
      )}

      {/* 3. Standalone Media Section (Full width video / image) */}
      {product.standaloneBlock && (
        <section className="w-full border-b border-fg/10">
          <div className="w-full aspect-[16/9] relative overflow-hidden bg-black/10">
            {product.standaloneBlock.mediaType === "video" && product.standaloneBlock.videoUrlDesktop ? (
              <video
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              >
                <source src={product.standaloneBlock.videoUrlDesktop} type="video/mp4" />
              </video>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.standaloneBlock.imageUrl}
                alt="Product Landscape"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-black/10 mix-blend-multiply" />
          </div>
        </section>
      )}

      {/* 3.2 Technical Specification Utilities */}
      <section className="px-page-gutter py-24 border-t border-fg/10 bg-black/[0.005] print:hidden">
        <div className="flex flex-col md:flex-row justify-between items-start mb-12">
          <div>
            <span className="font-mono text-[1.2rem] uppercase opacity-40">(Interactive Client Utilities)</span>
            <h3 className="font-sans text-[2.8rem] font-medium uppercase mt-2">Logistics & Care Studio</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start font-mono text-[1.2rem] uppercase">
          
          {/* Left Column: Stain Simulator and Patina Slider */}
          <div className="flex flex-col gap-12">
            
            {/* Stain Care Simulator */}
            <div className="border border-fg/10 p-6 rounded-sm bg-black/[0.005]">
              <span className="opacity-40 block mb-4">(01 / Material Stain Care Simulator)</span>
              
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center gap-2">
                  <span>Select Spill:</span>
                  <div className="flex gap-2">
                    {["wine", "oil", "espresso"].map((type) => (
                      <button
                        key={type}
                        onClick={() => { setSpillType(type as any); playPluck(900); }}
                        className={`border px-2 py-1 cursor-pointer transition-colors ${
                          spillType === type ? "border-fg bg-fg/10 text-fg" : "border-fg/15 opacity-40 hover:opacity-100"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center gap-2 border-t border-fg/5 pt-4">
                  <span>Sealing Treatment:</span>
                  <div className="flex gap-2">
                    {["raw", "sealed"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => { setSealerOption(opt as any); playPluck(950); }}
                        className={`border px-2 py-1 cursor-pointer transition-colors ${
                          sealerOption === opt ? "border-fg bg-fg/10 text-fg" : "border-fg/15 opacity-40 hover:opacity-100"
                        }`}
                      >
                        {opt === "raw" ? "Raw (Unsealed)" : "Honed Sealer"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border border-fg/10 bg-bg p-4 rounded-sm mt-4 min-h-[5rem] flex items-center">
                  <p className="text-[1.1rem] leading-relaxed opacity-75">
                    {(() => {
                      const isWood = activeVariant.material.toLowerCase().includes("oak") || activeVariant.material.toLowerCase().includes("walnut");
                      if (sealerOption === "raw") {
                        if (spillType === "wine") {
                          return isWood 
                            ? "CRITICAL. Wine penetrates timber grain instantly, causing swelling and deep red fibers ring outlines." 
                            : "CRITICAL. Red wine acidifies limestone and absorbs in travertine pits within 3 minutes, leaving permanent pink voids.";
                        }
                        if (spillType === "oil") {
                          return isWood
                            ? "HIGH RISK. Oils stain raw fibers, leaving dark grease spots that gather dust particles."
                            : "HIGH RISK. Acidic oils soak deeply into stone pores, creating dark, unremovable grey circles.";
                        }
                        return isWood
                          ? "MODERATE. Espresso leaves tan stains. Sanding required to clear walnut/oak pores."
                          : "HIGH RISK. Espresso coffee residue leaves dark rings. Requires neutral cleaners.";
                      } else {
                        return "SAFE. Sealing creates a water-repellent layer. Spill pools on top. Wipe off within 24 hours with a damp cloth.";
                      }
                    })()}
                  </p>
                </div>
              </div>
            </div>

            {/* Patina aging timeline */}
            <div className="border border-fg/10 p-6 rounded-sm bg-black/[0.005]">
              <div className="flex justify-between items-center mb-4">
                <span className="opacity-40">(02 / Patina & Surface Aging)</span>
                <span className="font-bold text-fg">{patinaAge} Years</span>
              </div>

              <div className="flex flex-col gap-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="25"
                  value={patinaAge}
                  onChange={(e) => {
                    setPatinaAge(parseInt(e.target.value, 10));
                    playPluck(850 + parseInt(e.target.value, 10) * 2);
                  }}
                  className="w-full accent-fg h-1 bg-fg/10 rounded-lg appearance-none cursor-pointer"
                />

                <div className="border border-fg/10 bg-bg p-4 rounded-sm min-h-[5rem] flex items-center">
                  <p className="text-[1.1rem] leading-relaxed opacity-75">
                    {(() => {
                      if (patinaAge === 0) return "Fresh quarry / studio cuts. Crisp facet edges, pristine natural stone coloration.";
                      if (patinaAge === 25) return "Oxidization active. Faint air-settled deposits gather inside open travertine pits; wood fibers deepen in hue.";
                      if (patinaAge === 50) return "Tactile wear. Hand-touched corners soften naturally, acquiring organic polished sheen.";
                      if (patinaAge === 75) return "Historical heirloom state. Deeper grain lines, stone develops rich volcanic character and wood acquires fine dark oil color.";
                      return "Centennial state. Fully integrated with environment. Rounded stone facets, wood developed rich character patterns.";
                    })()}
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Swatch Kit and Acoustic Tester */}
          <div className="flex flex-col gap-12">
            
            {/* Finish Swatch Sample Request Kit */}
            <div className="border border-fg/10 p-6 rounded-sm bg-black/[0.005]">
              <span className="opacity-40 block mb-4">(03 / Finish Swatch Sample Request Kit)</span>
              
              {!sampleRequested ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSampleRequested(true);
                    playPluck(1100);
                  }}
                  className="flex flex-col gap-4 text-[1.2rem]"
                >
                  <p className="text-[1.1rem] leading-relaxed opacity-65 normal-case">
                    Order a physical 4x4-inch sample block of Third Studio finishes.
                  </p>
                  
                  <div className="flex flex-col gap-2">
                    <label className="opacity-60">Select Finish Sample:</label>
                    <select className="bg-transparent border border-fg/20 p-3 font-mono text-[1.2rem] text-fg outline-none focus:border-fg rounded-sm">
                      <option value="travertine" className="bg-bg text-fg">Puebla Red Travertine</option>
                      <option value="basalt" className="bg-bg text-fg">Jalisco Volcanic Basalt</option>
                      <option value="walnut" className="bg-bg text-fg">Michoacan Walnut Wood</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="opacity-60">Shipping Destination Address:</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 54 Bond St, New York, NY"
                      className="bg-transparent border border-fg/20 p-3 font-mono text-[1.2rem] text-fg outline-none focus:border-fg rounded-sm uppercase"
                    />
                  </div>

                  <button
                    type="submit"
                    className="border border-fg py-3 px-4 font-mono text-[1.1rem] text-center uppercase hover:bg-fg hover:text-bg transition-colors mt-2 cursor-pointer font-bold tracking-wider"
                  >
                    Request Sample Block ↗
                  </button>
                </form>
              ) : (
                <div className="border border-fg/15 bg-bg p-6 rounded-sm text-center">
                  <p className="font-mono text-[1.2rem] font-bold text-green-500 mb-2">
                    ✓ REQUEST DISPATCHED
                  </p>
                  <p className="text-[1.1rem] opacity-75 normal-case">
                    Your material swatch block sample has been logged. Dispatch carrier coordinates will be sent to your email.
                  </p>
                  <button
                    onClick={() => { setSampleRequested(false); playPluck(900); }}
                    className="mt-4 text-[1rem] underline font-mono cursor-pointer"
                  >
                    Request Another
                  </button>
                </div>
              )}
            </div>

            {/* Room Acoustics Reverb Tester */}
            <div className="border border-fg/10 p-6 rounded-sm bg-black/[0.005]">
              <span className="opacity-40 block mb-4">(04 / Room Acoustics Reverb Tester)</span>
              
              <div className="flex flex-col gap-4">
                <p className="text-[1.1rem] leading-relaxed opacity-65 normal-case">
                  Test how dense geological masses absorb high frequency noise echoes in a space.
                </p>

                <div className="flex justify-between items-center border-b border-fg/5 pb-4">
                  <span className="opacity-60">Active Finish:</span>
                  <span className="font-bold">{activeVariant.material}</span>
                </div>

                <div className="flex justify-between items-center border-b border-fg/5 pb-4">
                  <span className="opacity-60">Estimated Echo Decay:</span>
                  <span className="font-bold">
                    {(() => {
                      const isStone = activeVariant.material.toLowerCase().includes("travertine") || 
                                      activeVariant.material.toLowerCase().includes("basalt") || 
                                      activeVariant.material.toLowerCase().includes("rock");
                      return isStone ? "0.65s (High Absorption)" : "2.10s (High Echo)";
                    })()}
                  </span>
                </div>

                <button
                  onClick={playAcousticChirp}
                  className="border border-fg py-3 px-4 font-mono text-[1.1rem] text-center uppercase hover:bg-fg hover:text-bg transition-colors mt-2 cursor-pointer font-bold tracking-wider"
                >
                  Trigger Acoustic Test 🔊
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 3.5 Live Production Roadmap Timeline */}
      <section className="px-page-gutter py-24 border-t border-fg/10 bg-black/[0.005] print:hidden">
        <div className="flex flex-col md:flex-row justify-between items-start mb-12">
          <div>
            <span className="font-mono text-[1.2rem] uppercase opacity-40">(Craftsmanship Schedule)</span>
            <h3 className="font-sans text-[2.8rem] font-medium uppercase mt-2">Production Timeline</h3>
          </div>
          <span className="font-mono text-[1.1rem] opacity-50 mt-2 md:mt-0 uppercase">Est. Lead Time: {activeVariant.leadTime}</span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-8 font-sans text-[1.3rem] uppercase">
          {[
            { step: "01", title: "Sourcing", desc: "Block selection at Jalisco/Puebla coordinates.", active: true },
            { step: "02", title: "Rough Cut", desc: "Primary slicing to scale ratios.", active: true },
            { step: "03", title: "Hand Carve", desc: "Chisel texturing and faceting by hand.", active: true },
            { step: "04", title: "Water Honing", desc: "Smoothing stone edges and air drying.", active: false },
            { step: "05", title: "Crate Craft", desc: "Custom structural pine wood packaging.", active: false },
            { step: "06", title: "Logistics", desc: "carrier dispatch and delivery coordinates.", active: false }
          ].map((item) => (
            <div key={item.step} className="flex flex-col gap-4 border-t border-fg/10 pt-6 relative">
              {item.active && (
                <div className="absolute top-0 left-0 w-full h-[2px] bg-fg" />
              )}
              <div className="flex justify-between items-center font-mono">
                <span className={item.active ? "font-bold text-fg" : "opacity-30"}>{item.step}</span>
                <span className={`text-[0.9rem] border px-2 py-0.5 font-bold ${
                  item.active ? "border-fg text-fg bg-fg/5 animate-pulse" : "border-fg/10 opacity-30"
                }`}>
                  {item.active ? "Active" : "Pending"}
                </span>
              </div>
              <h4 className={`text-[1.5rem] font-semibold mt-2 ${item.active ? "opacity-100" : "opacity-35"}`}>
                {item.title}
              </h4>
              <p className={`text-[1.1rem] leading-relaxed uppercase ${item.active ? "opacity-75" : "opacity-30"}`}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Full screen Next Product Anchor link */}
      <section className="w-full border-t border-b border-fg/10">
        <Link
          href={`/products/${nextProduct.slug}`}
          className="flex flex-col items-center justify-center py-24 md:py-36 hover:bg-fg/5 transition-all text-center relative group overflow-hidden"
        >
          <span className="font-mono text-[1.2rem] uppercase opacity-45 mb-4">
            (Next Object)
          </span>
          <h2 className="font-sans text-[3rem] md:text-[5.4rem] font-medium uppercase leading-none group-hover:scale-102 transition-transform duration-500">
            {nextProduct.title}
          </h2>
          <span className="font-mono text-[1.2rem] opacity-35 mt-4">
            Explore &rarr;
          </span>
        </Link>
      </section>

      {/* 5. Infinite Products Carousel (Marquee) */}
      <section className="py-12 overflow-hidden border-b border-fg/10 bg-black/[0.01]">
        <div className="flex w-max animate-marquee gap-8">
          {/* Double list to loop seamlessly */}
          {[...products, ...products].map((p, index) => (
            <Link
              key={`${p.slug}-${index}`}
              href={`/products/${p.slug}`}
              className="w-[12rem] md:w-[18rem] aspect-[3/4] overflow-hidden bg-black/5 relative block shrink-0 hover:opacity-60 transition-opacity"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.variants[0].imageUrl}
                alt={p.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 left-2 font-mono text-[1rem] text-white mix-blend-difference uppercase">
                {p.title}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Lightbox Gallery Modal overlay */}
      {galleryOpen && (
        <div className="fixed inset-0 z-[111] bg-bg-invert text-fg-invert flex flex-col justify-between p-gutter">
          <div className="flex justify-between items-center py-4 border-b border-fg-invert/10">
            <span className="font-mono text-[1.2rem] uppercase tracking-wider">
              {product.title} — Spec Images ({activeImageIndex + 1}/{allGalleryImages.length})
            </span>
            <button
              onClick={() => setGalleryOpen(false)}
              className="font-mono text-[1.2rem] uppercase border border-fg-invert/20 py-2 px-6 hover:bg-bg hover:text-fg transition-all cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center relative py-12">
            <button
              onClick={() => setActiveImageIndex((prev) => (prev - 1 + allGalleryImages.length) % allGalleryImages.length)}
              className="absolute left-4 border border-fg-invert/20 p-4 rounded-full hover:bg-bg hover:text-fg transition-colors cursor-pointer"
            >
              &larr;
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={allGalleryImages[activeImageIndex]}
              alt=""
              className="max-w-full max-h-[70vh] object-contain rounded-sm"
            />

            <button
              onClick={() => setActiveImageIndex((prev) => (prev + 1) % allGalleryImages.length)}
              className="absolute right-4 border border-fg-invert/20 p-4 rounded-full hover:bg-bg hover:text-fg transition-colors cursor-pointer"
            >
              &rarr;
            </button>
          </div>

          <div className="flex gap-4 justify-center py-4 overflow-x-auto">
            {allGalleryImages.map((src, index) => (
              <button
                key={index}
                onClick={() => setActiveImageIndex(index)}
                className={`w-[6rem] aspect-[3/4] overflow-hidden rounded-sm shrink-0 border-2 cursor-pointer ${
                  index === activeImageIndex ? "border-white" : "border-transparent opacity-40"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 7. CAD/BIM Lead Capture Gate Modal */}
      {cadModalOpen && (
        <div className="fixed inset-0 z-[222] bg-bg/85 backdrop-blur-md flex items-center justify-center p-6 print:hidden">
          <div className="border border-fg p-8 bg-bg max-w-[38rem] w-full font-mono uppercase rounded-sm shadow-xl flex flex-col gap-6">
            <div>
              <span className="opacity-40 text-[1.1rem] block mb-1">(Professional Assets Registry)</span>
              <h3 className="font-sans text-[2.2rem] font-medium leading-none text-fg">Unlock Technical Downloads</h3>
            </div>
            
            <p className="text-[1.1rem] leading-relaxed opacity-65 normal-case">
              Please verify your professional credentials to unlock vector DWG, Revit RFA, and high-fidelity OBJ digital assets.
            </p>

            <form onSubmit={handleUnlockDownloads} className="flex flex-col gap-4 text-[1.2rem]">
              <div className="flex flex-col gap-2">
                <label className="opacity-55">Designer Name</label>
                <input
                  type="text"
                  name="designer"
                  required
                  placeholder="e.g. Alexis Vance"
                  className="bg-transparent border border-fg/20 p-3 font-mono text-[1.2rem] text-fg focus:border-fg outline-none rounded-sm uppercase"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="opacity-55">Firm / Architecture Office</label>
                <input
                  type="text"
                  name="firm"
                  required
                  placeholder="e.g. Vance Architects"
                  className="bg-transparent border border-fg/20 p-3 font-mono text-[1.2rem] text-fg focus:border-fg outline-none rounded-sm uppercase"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="opacity-55">Work Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="e.g. contact@vance.design"
                  className="bg-transparent border border-fg/20 p-3 font-mono text-[1.2rem] text-fg focus:border-fg outline-none rounded-sm uppercase"
                />
              </div>

              <div className="flex gap-4 mt-4">
                <button
                  type="button"
                  onClick={() => { setCadModalOpen(false); playPluck(800); }}
                  className="border border-fg/20 hover:border-fg py-3 px-6 flex-1 cursor-pointer bg-transparent uppercase font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="border border-fg py-3 px-6 flex-1 cursor-pointer bg-fg text-bg uppercase font-bold hover:opacity-90"
                >
                  Unlock Assets
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


