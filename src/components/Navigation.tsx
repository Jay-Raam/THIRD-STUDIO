"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { playPluck, toggleSound, isSoundEnabled, updateDroneVolume, stopDrone } from "@/utils/haptics";

interface NavigationProps {
  onToggleInfo: () => void;
  isInfoOpen: boolean;
}

export default function Navigation({ onToggleInfo, isInfoOpen }: NavigationProps) {
  const pathname = usePathname();
  const [nyTime, setNyTime] = useState("");
  const [scrollPercent, setScrollPercent] = useState("00%");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const savedUnit = localStorage.getItem("unit_system") as "metric" | "imperial";
    if (savedUnit) setUnitSystem(savedUnit);
  }, []);

  // Close mobile menu on page navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleToggleUnit = () => {
    const next = unitSystem === "metric" ? "imperial" : "metric";
    setUnitSystem(next);
    localStorage.setItem("unit_system", next);
    window.dispatchEvent(new Event("unit-system-change"));
    playPluck(1100);
  };



  // Clock updating New York time
  useEffect(() => {
    const updateClock = () => {
      const options: Intl.DateTimeFormatOptions = {
        timeZone: "America/New_York",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      };
      const formatter = new Intl.DateTimeFormat("en-US", options);
      const parts = formatter.formatToParts(new Date());
      const hour = parts.find((p) => p.type === "hour")?.value || "00";
      const minute = parts.find((p) => p.type === "minute")?.value || "00";
      setNyTime(`${hour}:${minute}`);
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Tracking scroll percentage
  useEffect(() => {
    let lastScrollTop = window.scrollY;
    let lastTime = performance.now();
    let timeoutId: any;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollPercent("00%");
        return;
      }
      const percent = Math.min(Math.max(Math.round((scrollTop / docHeight) * 100), 0), 100);
      setScrollPercent(`${percent.toString().padStart(2, "0")}%`);

      // Velocity calculation (pixels per second)
      const currentTime = performance.now();
      const timeDiff = currentTime - lastTime;
      if (timeDiff > 0) {
        const scrollDiff = scrollTop - lastScrollTop;
        const velocity = (scrollDiff / timeDiff) * 1000;
        updateDroneVolume(velocity);
      }
      lastScrollTop = scrollTop;
      lastTime = currentTime;

      // Reset drone after scrolling stops
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        stopDrone();
      }, 150);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(timeoutId);
    };
  }, [pathname]);

  // Load and apply theme
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark";
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = savedTheme || (prefersDark ? "dark" : "light");

    setTheme(initialTheme);
    document.body.setAttribute("data-theme", initialTheme);
  }, []);

  // Load and apply sound state
  useEffect(() => {
    setSoundEnabled(isSoundEnabled());
    const handleSoundToggle = () => {
      setSoundEnabled(isSoundEnabled());
    };
    window.addEventListener("sound-toggle", handleSoundToggle);
    return () => window.removeEventListener("sound-toggle", handleSoundToggle);
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    toggleSound(next);
    if (next) {
      playPluck(1100);
    }
  };

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const newTheme = theme === "dark" ? "light" : "dark";

    if (!document.startViewTransition) {
      setTheme(newTheme);
      document.body.setAttribute("data-theme", newTheme);
      localStorage.setItem("theme", newTheme);
      return;
    }

    const x = e.clientX;
    const y = e.clientY;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      setTheme(newTheme);
      document.body.setAttribute("data-theme", newTheme);
      localStorage.setItem("theme", newTheme);
    });

    transition.ready.then(() => {
      const clipPath = [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`
      ];

      document.documentElement.animate(
        {
          clipPath: theme === "dark" ? clipPath : clipPath.reverse()
        },
        {
          duration: 650,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          pseudoElement: theme === "dark" ? "::view-transition-new(root)" : "::view-transition-old(root)"
        }
      );
    });
  };

  return (
    <header className="fixed top-0 left-0 w-full p-gutter z-[106] pointer-events-none text-white">
      <nav className="flex items-center justify-between w-full font-sans font-medium text-[1.2rem] xl:text-[1.6rem] uppercase tracking-wide pointer-events-auto text-white mix-blend-difference">
        {/* Left Side: Logo link, Time clock, Scroll progress */}
        <div className="flex items-center gap-[4.3rem] xl:gap-[5.7rem]">
          <Link
            href="/"
            className="hover:opacity-50 transition-opacity font-bold font-sans"
            data-magnetic
            onMouseEnter={() => playPluck(850)}
            onClick={() => playPluck(1050)}
          >
            THIRD
          </Link>

          <div className="hidden xl:block font-mono opacity-50">
            {nyTime} New York, NY
          </div>

          <div className="font-mono tabular-nums opacity-80">
            {scrollPercent}
          </div>
        </div>

        {/* Right Side: Links & Light/Dark Switcher (desktop) */}
        <div className="hidden xl:flex items-center gap-[2.5rem]">
          {/* Links */}
          <div className="flex items-center gap-[2.5rem]">
            <Link
              href="/"
              className={`flex items-center gap-1 hover:opacity-100 transition-all ${pathname === "/" ? "opacity-100" : "opacity-50"
                }`}
              data-magnetic
              onMouseEnter={() => playPluck(850)}
              onClick={() => playPluck(1050)}
            >
              <span className="font-mono text-[1.1rem] opacity-50">1.</span>
              <span>Home</span>
            </Link>

            <Link
              href="/products"
              className={`flex items-center gap-1 hover:opacity-100 transition-all ${pathname.startsWith("/products") && pathname !== "/products"
                ? "opacity-50"
                : pathname === "/products"
                  ? "opacity-100"
                  : "opacity-50"
                }`}
              data-magnetic
              onMouseEnter={() => playPluck(850)}
              onClick={() => playPluck(1050)}
            >
              <span className="font-mono text-[1.1rem] opacity-50">2.</span>
              <span>Index</span>
            </Link>

            <Link
              href="/planner"
              className={`flex items-center gap-1 hover:opacity-100 transition-all ${pathname === "/planner" ? "opacity-100" : "opacity-50"
                }`}
              data-magnetic
              onMouseEnter={() => playPluck(850)}
              onClick={() => playPluck(1050)}
            >
              <span className="font-mono text-[1.1rem] opacity-50">3.</span>
              <span>Planner</span>
            </Link>

            <button
              onClick={() => {
                onToggleInfo();
                playPluck(1050);
              }}
              className={`flex items-center gap-1 cursor-pointer hover:opacity-100 transition-all uppercase border-none bg-transparent p-0 text-[1.2rem] xl:text-[1.6rem] ${isInfoOpen ? "opacity-100 font-bold" : "opacity-50"
                }`}
              data-magnetic
              onMouseEnter={() => playPluck(850)}
            >
              <span className="font-mono text-[1.1rem] opacity-50">4.</span>
              <span>Information</span>
            </button>
          </div>

          {/* Unit System Switcher */}
          <button
            onClick={handleToggleUnit}
            className="font-mono text-[1rem] xl:text-[1.1rem] opacity-35 hover:opacity-100 transition-opacity cursor-pointer uppercase border-none bg-transparent p-0 select-none tracking-wider font-medium text-white"
            data-magnetic
            onMouseEnter={() => playPluck(850)}
          >
            [{unitSystem === "metric" ? "MTRC/KG" : "IMPR/LBS"}]
          </button>

          {/* Sound Toggle Toggle Button */}
          <button
            onClick={handleToggleSound}
            className="font-mono text-[1rem] xl:text-[1.1rem] opacity-35 hover:opacity-100 transition-opacity cursor-pointer uppercase border-none bg-transparent p-0 select-none tracking-wider font-medium text-white"
            data-magnetic
            onMouseEnter={() => playPluck(850)}
          >
            [{soundEnabled ? "Sound On" : "Sound Off"}]
          </button>

          {/* Theme Toggle Dot */}
          <button
            onClick={(e) => {
              toggleTheme(e);
              playPluck(1200);
            }}
            className="relative w-[1rem] h-[1rem] rounded-full bg-white border-none cursor-pointer p-0 hover:scale-125 transition-transform"
            aria-label="Toggle theme"
            title="Toggle theme"
            data-magnetic
            onMouseEnter={() => playPluck(850)}
          >
            <span className="absolute inset-0 rounded-full bg-white animate-pulse opacity-10"></span>
          </button>
        </div>

        {/* Mobile: Theme Dot & Hamburger Trigger */}
        <div className="flex xl:hidden items-center gap-6 z-[160] pointer-events-auto">
          {/* Theme Toggle Dot (Mobile) */}
          <button
            onClick={(e) => {
              toggleTheme(e);
              playPluck(1200);
            }}
            className="relative w-[1rem] h-[1rem] rounded-full bg-white border-none cursor-pointer p-0 hover:scale-125 transition-transform"
            aria-label="Toggle theme"
            title="Toggle theme"
            data-magnetic
            onMouseEnter={() => playPluck(850)}
          >
            <span className="absolute inset-0 rounded-full bg-white animate-pulse opacity-10"></span>
          </button>

          {/* Hamburger button (Mobile) */}
          <button
            onClick={() => {
              setMobileMenuOpen((s) => !s);
              playPluck(1000);
            }}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="relative w-7 h-4 flex flex-col justify-between items-center border-none bg-transparent p-0 cursor-pointer"
            data-magnetic
            onMouseEnter={() => playPluck(850)}
          >
            <span className={`block w-6 h-[2px] bg-white transition-transform duration-300 origin-center ${mobileMenuOpen ? "translate-y-[7px] rotate-45" : ""}`}></span>
            <span className={`block w-6 h-[2px] bg-white transition-opacity duration-300 ${mobileMenuOpen ? "opacity-0" : ""}`}></span>
            <span className={`block w-6 h-[2px] bg-white transition-transform duration-300 origin-center ${mobileMenuOpen ? "-translate-y-[7px] -rotate-45" : ""}`}></span>
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div 
          role="dialog" 
          aria-modal="true" 
          className="fixed inset-0 z-[105] bg-black flex flex-col justify-between p-gutter pt-32 pointer-events-auto mix-blend-normal text-white overflow-y-auto"
        >
          {/* Top Divider */}
          <div className="border-t border-white/10 w-full pt-8 flex-1 flex flex-col justify-between">
            {/* Links Stack - Left-Aligned, Large Editorial Typography */}
            <nav className="flex flex-col gap-6 items-start font-sans font-medium text-[2.2rem] uppercase tracking-wide">
              <Link
                href="/"
                onClick={() => {
                  setMobileMenuOpen(false);
                  playPluck(1050);
                }}
                className={`flex items-baseline gap-4 hover:opacity-100 transition-opacity ${
                  pathname === "/" ? "opacity-100 font-bold" : "opacity-45"
                }`}
              >
                <span className="font-mono text-[1.2rem] opacity-40">01</span>
                <span>Home</span>
              </Link>

              <Link
                href="/products"
                onClick={() => {
                  setMobileMenuOpen(false);
                  playPluck(1050);
                }}
                className={`flex items-baseline gap-4 hover:opacity-100 transition-opacity ${
                  pathname.startsWith("/products") ? "opacity-100 font-bold" : "opacity-45"
                }`}
              >
                <span className="font-mono text-[1.2rem] opacity-40">02</span>
                <span>Index</span>
              </Link>

              <Link
                href="/planner"
                onClick={() => {
                  setMobileMenuOpen(false);
                  playPluck(1050);
                }}
                className={`flex items-baseline gap-4 hover:opacity-100 transition-opacity ${
                  pathname === "/planner" ? "opacity-100 font-bold" : "opacity-45"
                }`}
              >
                <span className="font-mono text-[1.2rem] opacity-40">03</span>
                <span>Planner</span>
              </Link>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onToggleInfo();
                  playPluck(1050);
                }}
                className="flex items-baseline gap-4 border-none bg-transparent p-0 text-[2.2rem] uppercase font-sans font-medium text-left text-white opacity-45 hover:opacity-100 cursor-pointer"
              >
                <span className="font-mono text-[1.2rem] opacity-40">04</span>
                <span>Information</span>
              </button>
            </nav>

            {/* Bottom Controls / Info - Grid System */}
            <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-8 mt-12 font-mono text-[1.1rem]">
              <div className="flex flex-col gap-4 items-start">
                <span className="text-[0.9rem] opacity-40 uppercase">(Preferences)</span>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={handleToggleUnit}
                    className="opacity-70 hover:opacity-100 transition-opacity cursor-pointer uppercase border-none bg-transparent p-0 text-white text-left tracking-wider font-medium"
                  >
                    [{unitSystem === "metric" ? "MTRC/KG" : "IMPR/LBS"}]
                  </button>

                  <button
                    onClick={handleToggleSound}
                    className="opacity-70 hover:opacity-100 transition-opacity cursor-pointer uppercase border-none bg-transparent p-0 text-white text-left tracking-wider font-medium"
                  >
                    [{soundEnabled ? "Sound On" : "Sound Off"}]
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-4 items-start justify-between">
                <div className="flex flex-col gap-2">
                  <span className="text-[0.9rem] opacity-40 uppercase">(Origin)</span>
                  <span className="opacity-70">{nyTime} New York, NY</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
