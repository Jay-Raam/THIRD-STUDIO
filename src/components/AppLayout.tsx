"use client";

import { useState, ReactNode, useEffect } from "react";
import Preloader from "./Preloader";
import Navigation from "./Navigation";
import NavigationDrawer from "./NavigationDrawer";
import CustomCursor from "./CustomCursor";
import Wipe from "./Wipe";
import SmoothScroll from "./SmoothScroll";

export default function AppLayout({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.error("Service worker registration error:", err);
      });
    }
  }, []);

  return (
    <SmoothScroll>
      {loading && <Preloader onComplete={() => setLoading(false)} />}
      <CustomCursor />
      <Navigation 
        onToggleInfo={() => setIsInfoOpen(!isInfoOpen)} 
        isInfoOpen={isInfoOpen} 
      />
      <NavigationDrawer 
        isOpen={isInfoOpen} 
        onClose={() => setIsInfoOpen(false)} 
      />
      <Wipe />
      <main className={loading ? "max-h-screen overflow-hidden" : ""}>
        {children}
      </main>
    </SmoothScroll>
  );
}
