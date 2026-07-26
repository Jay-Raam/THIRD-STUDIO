"use client";

import { useState } from "react";
import Link from "next/link";

interface Slide {
  id: string;
  title: string;
  category: string;
  slug: string;
  imageUrl: string;
}

export default function ResizingSlider() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const slides: Slide[] = [
    {
      id: "01",
      title: "M_001 Chair",
      category: "Seating",
      slug: "001-chair",
      imageUrl: "https://cdn.sanity.io/images/o1ngwo7b/production/2c9e1ad39e545e2f2aca9bf9ffbc7db0faee35ff-2500x3300.png",
    },
    {
      id: "02",
      title: "M_002 Side Table",
      category: "Tables",
      slug: "002-side-table",
      imageUrl: "https://cdn.sanity.io/images/o1ngwo7b/production/98a9445c66fc7589c2711cc086410aa90fef30bc-2500x3300.jpg",
    },
    {
      id: "03",
      title: "M_006 Console",
      category: "Tables",
      slug: "006-console",
      imageUrl: "https://cdn.sanity.io/images/o1ngwo7b/production/18c47d8dc093e2f133b3beaf3d752479392ba1f4-2500x3300.jpg",
    },
    {
      id: "04",
      title: "M_004 Lamp",
      category: "Lighting",
      slug: "004-lamp",
      imageUrl: "https://cdn.sanity.io/images/o1ngwo7b/production/affb2cc222480fa6f7ab67606bb7dfb64f0a5fe5-2500x3300.jpg",
    },
  ];

  return (
    <section className="py-24 border-t border-b border-fg/10">
      <div className="px-page-gutter mb-8 flex justify-between items-end">
        <div>
          <span className="font-mono text-[1.2rem] uppercase opacity-40">(Interactive Gallery)</span>
          <h3 className="font-sans text-[2.4rem] font-medium uppercase mt-2">Sculptural Finishes</h3>
        </div>
        <Link href="/products" className="font-mono text-[1.2rem] uppercase hover:underline opacity-65">
          View all 19 objects &rarr;
        </Link>
      </div>

      {/* Horizontal Flex Grid of Resizing Columns */}
      <div className="w-full h-[50vh] md:h-[65vh] flex gap-4 px-page-gutter overflow-hidden select-none">
        {slides.map((slide, index) => {
          // Dynamic width calculations based on hover
          let flexBasis = "25%";
          if (hoveredIndex !== null) {
            flexBasis = hoveredIndex === index ? "46%" : "18%";
          }

          return (
            <Link
              key={slide.id}
              href={`/products/${slide.slug}`}
              className="relative h-full overflow-hidden transition-all duration-[700ms] ease-out flex flex-col justify-between p-6 bg-black/5 group cursor-none"
              style={{ flexBasis }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              data-cursor="Dbl-Click to Expand"
            >
              {/* Slide Background Image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.imageUrl}
                alt={slide.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 opacity-80" />

              {/* Card Meta Content (top) */}
              <div className="relative z-10 flex justify-between font-mono text-[1.2rem] text-white uppercase tracking-wider">
                <span>{slide.id}</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {slide.category}
                </span>
              </div>

              {/* Card Info Content (bottom) */}
              <div className="relative z-10 text-white">
                <h4 className="font-sans text-[2rem] md:text-[2.6rem] font-medium leading-none uppercase">
                  {slide.title}
                </h4>
                <p className="font-mono text-[1.1rem] opacity-0 group-hover:opacity-60 mt-2 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                  Explore Details
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
