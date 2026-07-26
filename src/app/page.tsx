"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { MonoLogo, LithLogo } from "@/components/LogoSVGs";
import ResizingSlider from "@/components/ResizingSlider";
import productsData from "@/data/products.json";
import { playPluck } from "@/utils/haptics";

function ParallaxCard({ 
  children, 
  speed = 1, 
  className 
}: { 
  children: React.ReactNode; 
  speed?: number; 
  className?: string; 
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [45 * speed, -45 * speed]);

  return (
    <motion.div
      ref={ref}
      style={{ y }}
      className={className}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-4%" }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const products = productsData.products;
  const [activeQuarry, setActiveQuarry] = useState<number | null>(null);
  const [hoveredLogbookIdx, setHoveredLogbookIdx] = useState<number | null>(null);
  const [mapMode, setMapMode] = useState<"quarries" | "collectors">("quarries");
  const [activeBioIdx, setActiveBioIdx] = useState<number | null>(null);
  const [videoFrame, setVideoFrame] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setVideoFrame((f) => (f + 1) % 4);
    }, 180);
    return () => clearInterval(interval);
  }, []);

  // We match products by slugs
  const homeProducts = [
    products.find((p) => p.slug === "001-chair"),
    products.find((p) => p.slug === "007-lounge-chair"),
    products.find((p) => p.slug === "010-dining-table"),
    products.find((p) => p.slug === "003-counter-stool"),
  ].filter(Boolean);

  // Infinite scroll wrap around logic
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;

      // When reaching near the bottom, jump to top seamlessly
      if (scrollTop >= docHeight - winHeight - 5) {
        window.scrollTo({ top: 5, behavior: "auto" });
      } else if (scrollTop <= 0) {
        window.scrollTo({ top: docHeight - winHeight - 10, behavior: "auto" });
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div ref={scrollContainerRef} className="w-full flex flex-col">
      {/* 1. Header MONO logo banner */}
      <section className="w-full pt-[8.5rem] md:pt-[12rem] px-page-gutter flex justify-center border-b border-fg/5">
        <MonoLogo className="w-full h-auto max-h-[14rem] md:max-h-[30rem] text-fg select-none animate-slide-up" />
      </section>

      {/* 2. Staggered Products Grid */}
      <section className="px-page-gutter py-24 flex flex-col gap-24">
        <div className="flex flex-col md:flex-row flex-wrap justify-between items-start gap-12">
          {homeProducts.map((product, index) => {
            if (!product) return null;

            // Apply different staggered layout properties based on index
            const widths = [
              "w-full md:w-[53rem]",
              "w-full md:w-[68.9rem] md:ml-auto md:mt-[22rem]",
              "w-full md:w-[82.7rem] md:mt-[14rem]",
              "w-full md:w-[35.3rem] md:ml-auto md:mt-[30rem]",
            ];

            const speeds = [0.4, 1.0, 0.6, 1.2];

            return (
              <ParallaxCard
                key={product.slug}
                speed={speeds[index] || 1.0}
                className={`flex flex-col group ${widths[index] || "w-full"}`}
              >
                {/* Product Image Link */}
                <Link
                  href={`/products/${product.slug}`}
                  className="w-full aspect-[3/4] overflow-hidden bg-black/5 relative block cursor-none"
                  data-cursor="Explore"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.variants[0].imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-black/5 mix-blend-multiply pointer-events-none" />
                </Link>

                {/* Product Info Metadata */}
                <div className="mt-6 flex justify-between font-sans text-[1.4rem] md:text-[1.6rem] font-medium tracking-wide uppercase">
                  <div className="flex flex-col">
                    <span className="opacity-95">{product.title}</span>
                    <span className="text-[1.1rem] opacity-40 font-mono mt-1">
                      {product.model}
                    </span>
                  </div>
                  
                  <div className="flex flex-col text-right">
                    <span className="opacity-60">
                      {product.variants.map((v) => v.material).join(" / ")}
                    </span>
                    <span className="text-[1.2rem] opacity-40 font-mono mt-1">
                      {product.dimensions}
                    </span>
                  </div>
                </div>
              </ParallaxCard>
            );
          })}
        </div>
      </section>

      {/* 3. Narrative Studio Statement */}
      <motion.section 
        className="px-page-gutter py-24 md:py-36 max-w-[100rem] mx-auto text-center flex flex-col items-center"
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="font-mono text-[1.2rem] uppercase opacity-40 mb-6">(Third Studio)</span>
        <h2 className="font-sans text-[2.4rem] md:text-[4rem] leading-[1.4] font-medium uppercase mb-12">
          Third Studio is a multidisciplinary design workshop exploring the intersection of collectible art, raw geology, and brutalist architecture. Based in New York and Mexico City, we design and produce furniture, lighting, and sculptural objects carved by hand from single blocks of volcanic stone and native timbers.
        </h2>
        <Link
          href="/products"
          className="border border-fg py-4 px-8 font-mono text-[1.2rem] uppercase hover:bg-fg hover:text-bg transition-colors cursor-pointer"
        >
          View Index Objects
        </Link>
      </motion.section>

      {/* Geological Material Archives */}
      <section className="px-page-gutter py-16 border-t border-fg/10 bg-black/[0.01]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 py-12">
          {[
            {
              num: "01",
              title: "Travertine Stone",
              text: "Sedimentary limestone formed in mineral hot springs. Marked by fibrous textures, natural voids, and an earthy warm hue that tells geological history."
            },
            {
              num: "02",
              title: "Volcanic Lava Rock",
              text: "Basaltic volcanic stone quarried in Jalisco, Mexico. Extremely dense, heat-resistant, and deeply textured with organic charcoal pores."
            },
            {
              num: "03",
              title: "Mexican Walnut",
              text: "Rich local timber carefully air-dried and hand-planed to highlight deep chocolate grain movements, providing warmth to clean geometries."
            }
          ].map((mat, idx) => {
            const svgDraw = {
              hidden: { pathLength: 0, opacity: 0 },
              visible: {
                pathLength: 1,
                opacity: 0.3,
                transition: {
                  pathLength: { type: "spring" as const, duration: 1.8, bounce: 0 },
                  opacity: { duration: 0.05 }
                }
              }
            };

            const svgs = [
              // Travertine layering outline
              <svg key="01" className="w-16 h-16 text-fg mb-6" viewBox="0 0 100 100" fill="none">
                <motion.path
                  d="M10 20 H90 M10 40 H90 M10 60 H90 M10 80 H90 M20 20 V80 M80 20 V80"
                  stroke="currentColor"
                  strokeWidth="2"
                  variants={svgDraw}
                />
              </svg>,
              // Lava Rock crater block outline
              <svg key="02" className="w-16 h-16 text-fg mb-6" viewBox="0 0 100 100" fill="none">
                <motion.path
                  d="M15 15 H85 V85 H15 Z M30 35 A5 5 0 1 1 30 34 Z M65 50 A8 8 0 1 1 65 49 Z M40 65 A6 6 0 1 1 40 64 Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  variants={svgDraw}
                />
              </svg>,
              // Walnut timber rings outline
              <svg key="03" className="w-16 h-16 text-fg mb-6" viewBox="0 0 100 100" fill="none">
                <motion.path
                  d="M50 50 A10 10 0 1 1 50 49 M50 50 A20 20 0 1 1 50 48 M50 50 A30 30 0 1 1 50 47 M50 50 A40 40 0 1 1 50 46"
                  stroke="currentColor"
                  strokeWidth="2"
                  variants={svgDraw}
                />
              </svg>
            ];

            return (
              <motion.div
                key={mat.num}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="flex flex-col border border-fg/5 p-8 rounded-sm bg-black/[0.005] hover:bg-black/[0.015] transition-colors duration-300"
              >
                {svgs[idx]}
                <span className="font-mono text-[1.2rem] uppercase opacity-40">{mat.num} / ({mat.title})</span>
                <p className="font-sans text-[1.6rem] md:text-[1.8rem] font-medium opacity-85 mt-4 leading-relaxed uppercase">
                  {mat.text}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Exhibition Log */}
      <section className="px-page-gutter py-24 border-t border-fg/10">
        <motion.div 
          className="flex flex-col md:flex-row justify-between items-start mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <span className="font-mono text-[1.2rem] uppercase opacity-40">(Exhibitions & Archives)</span>
            <h3 className="font-sans text-[2.8rem] font-medium uppercase mt-2">Selected Shows</h3>
          </div>
        </motion.div>
        
        <div className="flex flex-col border-t border-fg/10 font-sans text-[1.4rem] md:text-[1.6rem] uppercase tracking-wide">
          {[
            { name: "Design Miami/ — New York, NY", year: "2026" },
            { name: "Material Matters — Milan, IT", year: "2025" },
            { name: "ZONAMACO — Mexico City, MX", year: "2025" },
            { name: "Studio Opening — Brooklyn, NY", year: "2024" }
          ].map((show, idx) => (
            <motion.div 
              key={show.name}
              className="flex justify-between py-6 border-b border-fg/5 opacity-80 hover:opacity-100 transition-opacity"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <span>{show.name}</span>
              <span className="font-mono opacity-50">{show.year}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Sourcing Coordinates & Provenance Map */}
      <section className="px-page-gutter py-24 border-t border-fg/10 bg-black/[0.01]">
        <motion.div 
          className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <span className="font-mono text-[1.2rem] uppercase opacity-40">
              {mapMode === "quarries" ? "(Geological Provenance)" : "(Global Dispersal)"}
            </span>
            <h3 className="font-sans text-[2.8rem] font-medium uppercase mt-2">
              {mapMode === "quarries" ? "Resource Extraction" : "Collector Placements"}
            </h3>
          </div>
          
          <div className="flex gap-4 font-mono text-[1.1rem]">
            <button
              onClick={() => { setMapMode("quarries"); playPluck(1050); }}
              className={`border py-2 px-3 cursor-pointer transition-colors bg-transparent ${
                mapMode === "quarries" ? "border-fg text-fg bg-fg/5 font-bold" : "border-fg/15 opacity-40 hover:opacity-100"
              }`}
            >
              [Quarries Map]
            </button>
            <button
              onClick={() => { setMapMode("collectors"); playPluck(1050); }}
              className={`border py-2 px-3 cursor-pointer transition-colors bg-transparent ${
                mapMode === "collectors" ? "border-fg text-fg bg-fg/5 font-bold" : "border-fg/15 opacity-40 hover:opacity-100"
              }`}
            >
              [Collectors Map]
            </button>
          </div>
        </motion.div>
        
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_2fr] gap-12 items-center">
          
          {/* Interactive Mini-Map */}
          <div className="w-full aspect-[4/3] border border-fg/10 rounded-sm bg-black/[0.02] relative p-6 flex flex-col justify-between">
            <span className="font-mono text-[1rem] opacity-40 uppercase">
              {mapMode === "quarries" ? "(Map: Sourcing Locations)" : "(Map: Placed Coordinates)"}
            </span>
            
            {/* Minimal coordinate plot grid */}
            <div className="w-full h-full relative mt-4">
              <svg className="absolute inset-0 w-full h-full text-fg opacity-10" viewBox="0 0 300 200" fill="none">
                <line x1="0" y1="100" x2="300" y2="100" stroke="currentColor" strokeWidth="1" strokeDasharray="4" />
                <line x1="150" y1="0" x2="150" y2="200" stroke="currentColor" strokeWidth="1" strokeDasharray="4" />
              </svg>

              {/* Pulsing Dots */}
              {(mapMode === "quarries"
                ? [
                    { name: "Tepeaca, Puebla", x: 180, y: 150, index: 0 },
                    { name: "Tequila, Jalisco", x: 80, y: 110, index: 1 },
                    { name: "San Pedro, CDMX", x: 150, y: 135, index: 2 }
                  ]
                : [
                    { name: "New York, USA", x: 120, y: 40, index: 0 },
                    { name: "Geneva, CHE", x: 230, y: 45, index: 1 },
                    { name: "Tokyo, JPN", x: 275, y: 80, index: 2 },
                    { name: "Mexico City, MX", x: 80, y: 110, index: 3 }
                  ]
              ).map((pt) => {
                const isActive = activeQuarry === pt.index;
                return (
                  <button
                    key={pt.name}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 z-10"
                    style={{ left: `${pt.x}px`, top: `${pt.y}px` }}
                    onMouseEnter={() => { setActiveQuarry(pt.index); playPluck(900); }}
                    onMouseLeave={() => setActiveQuarry(null)}
                  >
                    <span className={`absolute -inset-2.5 rounded-full transition-all duration-300 ${
                      isActive ? "bg-fg/20 scale-125" : "bg-fg/5 scale-100"
                    }`}></span>
                    <span className={`block w-[1rem] h-[1rem] rounded-full transition-colors ${
                      isActive ? "bg-fg scale-110" : "bg-fg/40 scale-100"
                    }`}></span>
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 font-mono text-[0.9rem] whitespace-nowrap bg-bg border border-fg/10 px-1 rounded-sm opacity-60">
                      {pt.name.split(",")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
            
            <div className="font-mono text-[0.9rem] opacity-35">
              {mapMode === "quarries" ? "Coordinates Snapped to Quarry Origins" : "Placements cataloged in global registry"}
            </div>
          </div>

          {/* Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {(mapMode === "quarries"
              ? [
                  {
                    tag: "Quarry 01 - Red Travertine",
                    loc: "Tepeaca, Puebla",
                    coord: "18.9712° N, 97.9814° W — ELEV. 2,120M",
                    index: 0
                  },
                  {
                    tag: "Quarry 02 - Volcanic Basalt",
                    loc: "Tequila, Jalisco",
                    coord: "20.8841° N, 103.8329° W — ELEV. 1,600M",
                    index: 1
                  },
                  {
                    tag: "Workshop - Fabrication",
                    loc: "San Pedro, CDMX",
                    coord: "19.3481° N, 99.1624° W — HAND-CARVED",
                    index: 2
                  }
                ]
              : [
                  {
                    tag: "Residence Placement 01",
                    loc: "Soho, New York",
                    coord: "Object 002 (Basalt Console)",
                    index: 0
                  },
                  {
                    tag: "Gallery Placement 02",
                    loc: "Geneva, Switzerland",
                    coord: "Object 007 (Travertine Lounge)",
                    index: 1
                  },
                  {
                    tag: "Private Salon 03",
                    loc: "Minato, Tokyo",
                    coord: "Object 010 (Oak Dining Table)",
                    index: 2
                  }
                ]
            ).map((q) => {
              const isActive = activeQuarry === q.index;
              return (
                <motion.div
                  key={q.tag}
                  className={`border p-6 flex flex-col justify-between h-[20rem] transition-colors duration-300 ${
                    isActive ? "border-fg bg-fg/5 shadow-md text-fg" : "border-fg/10 bg-transparent text-fg"
                  }`}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: q.index * 0.15, ease: [0.16, 1, 0.3, 1] }}
                  onMouseEnter={() => { setActiveQuarry(q.index); playPluck(850); }}
                  onMouseLeave={() => setActiveQuarry(null)}
                >
                  <span className="font-mono text-[1.1rem] opacity-40 uppercase">({q.tag})</span>
                  <div>
                    <p className="font-sans text-[1.8rem] font-medium opacity-90 uppercase">{q.loc}</p>
                    <p className="font-mono text-[1.2rem] opacity-50 mt-2">{q.coord}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Studio Logbook / Fabrication Notes */}
      <section className="px-page-gutter py-24 border-t border-fg/10 bg-black/[0.01]">
        <motion.div 
          className="flex flex-col md:flex-row justify-between items-start mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <span className="font-mono text-[1.2rem] uppercase opacity-40">(Studio Logbook)</span>
            <h3 className="font-sans text-[2.8rem] font-medium uppercase mt-2">Fabrication Notes</h3>
          </div>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            {
              num: "01",
              title: "Stone Splitting",
              text: "Using traditional hand wedges and hammers to split basalt boulders along raw cleavage planes. Each fracture is determined by natural cooling patterns of volcanic lava.",
              meta: "Puebla Quarry / June 2026"
            },
            {
              num: "02",
              title: "Textural Finishing",
              text: "Hand-honed surfaces using coarse abrasive blocks. Leaving minor voids and raw pits exposed to maintain organic tactility and structural honesty.",
              meta: "CDMX Workshop / July 2026"
            },
            {
              num: "03",
              title: "Crating & Logistics",
              text: "Custom oak timber frames built specifically to support individual objects weighing up to 800 kilograms. Secured with high-density padding for global export.",
              meta: "Logistics Terminal / Aug 2026"
            }
          ].map((note, idx) => {
            const isBioOpen = activeBioIdx === idx;
            return (
              <motion.div
                key={note.num}
                onClick={() => {
                  setActiveBioIdx(isBioOpen ? null : idx);
                  playPluck(1100);
                }}
                className="flex flex-col justify-between border-t border-fg/15 pt-6 h-[24rem] relative group overflow-hidden cursor-pointer bg-transparent"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: idx * 0.15, ease: [0.16, 1, 0.3, 1] }}
                onMouseEnter={() => { if (!isBioOpen) { setHoveredLogbookIdx(idx); playPluck(850); } }}
                onMouseLeave={() => setHoveredLogbookIdx(null)}
              >
                {isBioOpen ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col justify-between h-full bg-fg text-bg p-6 absolute inset-0 z-20 font-mono uppercase"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveBioIdx(null);
                      playPluck(900);
                    }}
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="opacity-45 text-[1rem]">({note.title} — Artisan Bio)</span>
                        <span className="text-[1.1rem] font-bold">[Close X]</span>
                      </div>
                      <h4 className="text-[2.2rem] font-sans font-medium uppercase mt-4">
                        {idx === 0 ? "R. Martinez" : idx === 1 ? "A. Garcia" : "M. Cruz"}
                      </h4>
                      <p className="text-[1.1rem] leading-relaxed mt-4 normal-case opacity-80">
                        {idx === 0 && "Roberto Martinez has split volcanic basalt blocks for 12 years. He reads natural faults inside volcanic rocks using iron wedges, ensuring precise cleft fractures."}
                        {idx === 1 && "Alejandro Garcia has carved travertine for 18 years. He specializes in hand-chiseling porous details and water-honing stone facets to expose raw mineral veins."}
                        {idx === 2 && "Manuel Cruz leads crating and transport safety. He designs structural pine frames and custom timber cushions to secure stone block loads up to 1,200kg."}
                      </p>
                    </div>
                    
                    <div className="flex justify-between text-[1rem] opacity-50 border-t border-bg/10 pt-4 mt-auto">
                      <span>Exp: {idx === 0 ? "12 Yrs" : idx === 1 ? "18 Yrs" : "9 Yrs"}</span>
                      <span>Tools: {idx === 0 ? "Iron Wedges" : idx === 1 ? "Flat Chisel" : "Timber Frames"}</span>
                    </div>
                  </motion.div>
                ) : (
                  <>
                    <div>
                      <span className="font-mono text-[1.1rem] opacity-40 uppercase">{note.num} / ({note.title})</span>
                      <p className="font-sans text-[1.5rem] md:text-[1.6rem] font-medium opacity-85 mt-4 leading-relaxed uppercase">
                        {note.text}
                      </p>
                    </div>
                    <div className="flex justify-between items-center mt-auto">
                      <span className="font-mono text-[1.1rem] opacity-35">{note.meta}</span>
                      <span className="font-mono text-[1rem] opacity-0 group-hover:opacity-60 transition-opacity">
                        [Read Bio &rarr;]
                      </span>
                    </div>

                    {/* Dynamic Video Diary Overlay */}
                    {hoveredLogbookIdx === idx && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute inset-0 bg-black text-white flex flex-col justify-between z-10 rounded-sm overflow-hidden"
                      >
                        {/* Background Video Frame Loop */}
                        <video
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="absolute inset-0 w-full h-full object-cover z-0 select-none pointer-events-none"
                          style={{
                            filter: "contrast(1.35) brightness(0.8) grayscale(1)"
                          }}
                        >
                          <source
                            src={
                              idx === 0
                                ? "/videos/stone_split_video.mp4"
                                : idx === 1
                                ? "/videos/stone_hone_video.mp4"
                                : "/videos/stone_crate_video.mp4"
                            }
                            type="video/mp4"
                          />
                        </video>

                        {/* Scanline CRT overlay effect */}
                        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(18,18,18,0)_50%,rgba(18,18,18,0.2)_50%)] bg-[size:100%_4px] pointer-events-none z-[1]" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10 z-[2]" />

                        <div className="relative z-10 p-6 flex flex-col justify-between h-full text-white">
                          <div className="flex justify-between items-start font-mono text-[0.95rem]">
                            <div className="flex gap-2 items-center">
                              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                              <span>LIVE DIARY [REC]</span>
                            </div>
                            <span>FRM: 00{videoFrame}</span>
                          </div>
                          
                          {/* Play button/Chisel icon overlay in center */}
                          <div className="flex-1 flex items-center justify-center my-4">
                            <div className="w-14 h-14 rounded-full border border-white/20 bg-black/40 backdrop-blur-xs flex items-center justify-center">
                              <svg className="w-5 h-5 text-white translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
                              </svg>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-2 font-mono">
                            <div className="flex justify-between items-center text-[0.9rem] opacity-75">
                              <span>AUDIO / MUTE</span>
                              <span>1080p @ 6FPS</span>
                            </div>
                            
                            {/* Frame timeline progress bar */}
                            <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden relative">
                              <div 
                                className="absolute top-0 left-0 h-full bg-white transition-all duration-150" 
                                style={{ width: `${(videoFrame + 1) * 25}%` }} 
                              />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Curatorial Reviews */}
      <section className="px-page-gutter py-24 border-t border-fg/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-baseline">
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="font-mono text-[1.2rem] uppercase opacity-40 block mb-6">(Curatorial Review)</span>
            <blockquote className="font-sans text-[2.2rem] md:text-[2.6rem] font-medium leading-[1.4] opacity-90 uppercase">
              &ldquo;Third Studio creates objects that feel closer to geological fragments or architectural artifacts than modern domestic furniture. A powerful presence that challenges contemporary proportions.&rdquo;
            </blockquote>
            <cite className="font-mono text-[1.2rem] opacity-50 block mt-4 uppercase not-italic">— Architectural Digest</cite>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="font-mono text-[1.2rem] uppercase opacity-40 block mb-6">(Material Critical Theory)</span>
            <blockquote className="font-sans text-[2.2rem] md:text-[2.6rem] font-medium leading-[1.4] opacity-90 uppercase">
              &ldquo;By allowing volcanic stone to retain its porous voids and heavy stature, the design workshop questions the boundary between human carving and natural decay.&rdquo;
            </blockquote>
            <cite className="font-mono text-[1.2rem] opacity-50 block mt-4 uppercase not-italic">— Wallpaper* Magazine</cite>
          </motion.div>
        </div>
      </section>

      {/* 4. Large Standalone Production Video Block */}
      <section className="px-page-gutter py-12">
        <motion.div 
          className="w-full aspect-[16/9] relative overflow-hidden bg-black/10"
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source
              src="https://cdn.sanity.io/files/o1ngwo7b/production/d23224e01cd84f10befa6efc30563fcb1308bb09.mp4"
              type="video/mp4"
            />
          </video>
          <div className="absolute inset-0 bg-black/10 mix-blend-multiply" />
        </motion.div>
      </section>

      {/* 5. Interactive Resizing Gallery */}
      <ResizingSlider />

      {/* 6. Footer LITH logo banner */}
      <section className="w-full py-24 md:py-36 px-page-gutter flex flex-col items-center justify-center border-t border-fg/5 gap-12">
        <motion.div
          className="w-full"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <LithLogo className="w-full h-auto max-h-[14rem] md:max-h-[30rem] text-fg select-none" />
        </motion.div>

        <div className="font-mono text-[1.2rem] uppercase opacity-40 mt-6 tracking-widest text-center">
          With Love by JAY
        </div>
      </section>

      {/* 7. Infinite Scroll Duplication logo */}
      <div className="w-full border-t border-fg/5 pt-[6rem] opacity-30 select-none pointer-events-none hidden md:block">
        <MonoLogo className="w-full h-auto max-h-[12rem] text-fg" />
      </div>
    </div>
  );
}
