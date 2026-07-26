"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import productsData from "@/data/products.json";

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NavigationDrawer({ isOpen, onClose }: NavigationDrawerProps) {
  const [hoveredProductIndex, setHoveredProductIndex] = useState(0);

  const products = productsData.products;

  // Core products with images for preview in the drawer
  const previewProducts = products.slice(0, 5);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Slideshow effect when menu is open and user isn't hovering
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setHoveredProductIndex((prev) => (prev + 1) % previewProducts.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isOpen, previewProducts.length]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[107] bg-bg-invert text-fg-invert transition-all duration-700 ease-out flex flex-col p-gutter">
      {/* Header spacer to offset the navigation height */}
      <div className="h-[6rem] md:h-[8.5rem] w-full" />

      {/* Info Drawer Content Grid */}
      <div className="flex-1 flex flex-col justify-between py-12">
        
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-[45rem_1fr] gap-12 md:gap-[10.6rem]">
          {/* Studio Description */}
          <div>
            <p className="font-mono text-[1.2rem] uppercase opacity-50 mb-6">
              (About Third)
            </p>
            <p className="font-sans text-[1.8rem] md:text-[2.2rem] leading-[1.4] md:leading-[1.5] font-medium opacity-90">
              Third Studio is a multidisciplinary design workshop exploring the intersection of collectible art, raw geology, and brutalist architecture. Based in New York and Mexico City, we design and produce furniture, lighting, and sculptural objects carved by hand from single blocks of volcanic stone and select native timbers.
            </p>
          </div>

          {/* Core Materials / Finishes */}
          <div>
            <p className="font-mono text-[1.2rem] uppercase opacity-50 mb-4">
              (Materials & Finishes)
            </p>
            <ul className="flex flex-col gap-2 font-sans text-[1.6rem] md:text-[2rem] font-medium opacity-85">
              <li>Travertine Stone</li>
              <li>Volcanic Lava Rock</li>
              <li>White Oak Wood</li>
              <li>Mexican Walnut</li>
              <li>Calacatta Viola & Onyx</li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 items-end mt-12">
          {/* Locations */}
          <div>
            <p className="font-mono text-[1.1rem] opacity-40 mb-2 uppercase">(Locations)</p>
            <p className="font-sans text-[1.4rem] md:text-[1.6rem] font-medium leading-tight">
              New York, NY<br />Mexico City, MX
            </p>
          </div>

          {/* Inquiries */}
          <div>
            <p className="font-mono text-[1.1rem] opacity-40 mb-2 uppercase">(Inquiries)</p>
            <a 
              href="mailto:inquiries@third.studio" 
              className="font-sans text-[1.4rem] md:text-[1.6rem] font-medium hover:underline block"
            >
              inquiries@third.studio
            </a>
          </div>

          {/* Socials & Trade Links */}
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[1.1rem] opacity-40 uppercase">(Links)</p>
            <a
              href="https://gpbkcm3pov4.typeform.com/to/OHGMHEZn"
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[1.4rem] md:text-[1.6rem] font-medium hover:underline flex items-center gap-1"
            >
              Third Trade Form
              <span className="text-[1.2rem] opacity-50">↗</span>
            </a>
            <a
              href="https://www.instagram.com/third.studio/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[1.4rem] md:text-[1.6rem] font-medium hover:underline flex items-center gap-1"
            >
              Instagram
              <span className="text-[1.2rem] opacity-50">↗</span>
            </a>
            <a
              href="#"
              className="font-sans text-[1.4rem] md:text-[1.6rem] font-medium hover:underline flex items-center gap-1 opacity-70"
            >
              Press & Archive
              <span className="text-[1.2rem] opacity-50">↗</span>
            </a>
          </div>

          {/* Double Click / Close CTA */}
          <div className="text-right relative z-30">
            <button
              onClick={onClose}
              className="border border-fg-invert text-fg-invert font-mono text-[1.2rem] uppercase py-3 px-6 hover:bg-bg hover:text-fg transition-all uppercase cursor-pointer"
            >
              Close Information
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic clip-path preview image container on the right (hidden on mobile) */}
      <div className="absolute bottom-[28%] right-[5%] w-[22rem] aspect-[3/4] overflow-hidden pointer-events-none hidden lg:block rounded-sm shadow-xl z-20">
        {previewProducts.map((p, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.slug}
            src={p.variants[0].imageUrl}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out transform ${
              index === hoveredProductIndex ? "opacity-100 scale-100" : "opacity-0 scale-110"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
