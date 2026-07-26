"use client";

import { useEffect, useState, useMemo } from "react";
import productsData from "@/data/products.json";

interface PreloaderProps {
  onComplete: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const [percent, setPercent] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  const products = productsData.products;

  // Gather variant images to pre-load, cached reference using useMemo
  const rotatorImages = useMemo(() => {
    return products
      .flatMap((p) => p.variants.map((v) => v.imageUrl))
      .filter(Boolean)
      .slice(0, 10);
  }, [products]); 

  useEffect(() => {
    let loadedCount = 0;
    const total = rotatorImages.length;
    
    if (total === 0) {
      setPercent(100);
      setIsFading(true);
      setTimeout(onComplete, 600);
      return;
    }

    // Interval to cycle through images in rotator
    const rotationInterval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % total);
    }, 250);

    // Smooth incremental animation frame for percentage counter
    let targetPercent = 0;
    let currentPercent = 0;

    const progressInterval = setInterval(() => {
      if (currentPercent < targetPercent) {
        currentPercent += 1;
        setPercent(currentPercent);
      }

      if (currentPercent >= 100) {
        clearInterval(progressInterval);
        clearInterval(rotationInterval);
        // Start fading
        setIsFading(true);
        setTimeout(() => {
          onComplete();
        }, 600);
      }
    }, 15);

    // Preload image entities
    rotatorImages.forEach((src) => {
      const img = new Image();
      img.onload = () => {
        loadedCount++;
        targetPercent = Math.round((loadedCount / total) * 100);
      };
      img.onerror = () => {
        loadedCount++;
        targetPercent = Math.round((loadedCount / total) * 100);
      };
      img.src = src;
    });

    return () => {
      clearInterval(rotationInterval);
      clearInterval(progressInterval);
    };
  }, [onComplete, rotatorImages]);

  return (
    <div
      className={`fixed inset-0 z-[109] bg-bg flex flex-col justify-between p-gutter transition-opacity duration-500 ease-in-out ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Custom split logo overlay in the center */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-full max-w-[20rem] md:max-w-[52.3rem]">
        {/* Left Part: THIRD */}
        <div className="text-[3rem] md:text-[6rem] font-sans font-bold uppercase tracking-wider select-none text-fg/10 absolute left-0 pr-4">
          THIRD
        </div>

        {/* Center Product Image Rotator */}
        <div className="w-[7.7rem] md:w-[20rem] aspect-[3/4] relative overflow-hidden bg-black/5 rounded-sm">
          {rotatorImages.map((src, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt=""
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
                index === currentImageIndex ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>

        {/* Right Part: STUDIO */}
        <div className="text-[3rem] md:text-[6rem] font-sans font-bold uppercase tracking-wider select-none text-fg/10 absolute right-0 pl-4">
          STUDIO
        </div>
      </div>

      {/* Preloader Footer Info */}
      <div className="mt-auto w-full flex items-center justify-between font-mono text-[1.2rem] md:text-[1.4rem] uppercase">
        <span className="opacity-50">Third Studio / Load</span>
        <span className="tabular-nums font-bold">
          {percent.toString().padStart(3, "0")}%
        </span>
      </div>
    </div>
  );
}
