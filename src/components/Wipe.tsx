"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function Wipe() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [text, setText] = useState("");

  useEffect(() => {
    // Trigger transition when pathname changes
    setText(pathname === "/" ? "Home" : pathname.includes("/products") ? "Index" : "Product");
    setActive(true);

    const timeout = setTimeout(() => {
      setActive(false);
    }, 1200);

    return () => clearTimeout(timeout);
  }, [pathname]);

  return (
    <div
      className={`fixed inset-0 z-[110] pointer-events-none transition-all duration-[1200ms] ${
        active ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Wipe Curtain Background */}
      <div
        className="absolute inset-0 bg-bg-invert text-fg-invert transition-transform duration-[1200ms] ease-in-out"
        style={{
          transform: active ? "translateY(0%)" : "translateY(-100%)",
        }}
      >
        {/* Swiping revealed text */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-sans font-medium uppercase text-[3.2rem] tracking-widest text-center opacity-40">
          {text}
        </div>
      </div>
    </div>
  );
}
