"use client";

import { useEffect, useState } from "react";

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);
  const [cursorText, setCursorText] = useState<string | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      let cursorX = e.clientX;
      let cursorY = e.clientY;
      
      if (opacity === 0) setOpacity(1);

      // 1. Magnetic element pull effect
      const magneticElements = document.querySelectorAll("[data-magnetic]");
      let activeMagnet: HTMLElement | null = null;
      let magnetCenterX = 0;
      let magnetCenterY = 0;

      magneticElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distX = e.clientX - centerX;
        const distY = e.clientY - centerY;
        const dist = Math.sqrt(distX * distX + distY * distY);

        // Threshold of 55 pixels for magnetic attraction
        if (dist < 55) {
          activeMagnet = el as HTMLElement;
          magnetCenterX = centerX;
          magnetCenterY = centerY;

          // Pull the button towards the cursor
          const pullX = distX * 0.35;
          const pullY = distY * 0.35;
          activeMagnet.style.transform = `translate(${pullX}px, ${pullY}px)`;
          activeMagnet.style.transition = "transform 0.1s ease-out";
        } else {
          // Reset button position if mouse left
          (el as HTMLElement).style.transform = "";
          (el as HTMLElement).style.transition = "transform 0.3s ease-out";
        }
      });

      // If magnetic link is active, snap the cursor halfway to the button center
      if (activeMagnet) {
        cursorX = magnetCenterX + (e.clientX - magnetCenterX) * 0.4;
        cursorY = magnetCenterY + (e.clientY - magnetCenterY) * 0.4;
      }

      setPosition({ x: cursorX, y: cursorY });

      // 2. Custom cursor label detection
      const target = e.target as HTMLElement;
      const hoverCursor = target.closest("[data-cursor]") as HTMLElement;
      if (hoverCursor) {
        const text = hoverCursor.getAttribute("data-cursor");
        setCursorText(text);
      } else {
        setCursorText(null);
      }
    };

    const handleMouseLeave = () => {
      setOpacity(0);
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      
      // Clean up magnetic styles when component unmounts
      const magneticElements = document.querySelectorAll("[data-magnetic]");
      magneticElements.forEach((el) => {
        (el as HTMLElement).style.transform = "";
        (el as HTMLElement).style.transition = "";
      });
    };
  }, [opacity]);

  return (
    <div
      className="fixed top-0 left-0 pointer-events-none z-[113] flex flex-col items-center justify-center mix-blend-difference transition-opacity duration-300 hidden md:flex"
      style={{
        transform: `translate(${position.x - 9}px, ${position.y - 9}px)`,
        opacity: opacity,
      }}
    >
      <div className="relative w-[1.8rem] h-[1.8rem]">
        {/* Vertical line */}
        <div className="absolute top-0 left-[calc(50%-0.5px)] w-[1px] h-full bg-white"></div>
        {/* Horizontal line */}
        <div className="absolute top-[calc(50%-0.5px)] left-0 w-full h-[1px] bg-white"></div>
      </div>
      
      {cursorText && (
        <div className="absolute top-full mt-2 left-50 transform -translate-x-1/2 overflow-hidden">
          <span className="font-mono text-[1.2rem] text-white whitespace-nowrap block animate-slide-up">
            {cursorText}
          </span>
        </div>
      )}
    </div>
  );
}
