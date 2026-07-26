"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import productsData from "@/data/products.json";
import { playPluck } from "@/utils/haptics";

interface PlacedObject {
  id: string;
  slug: string;
  x: number;
  y: number;
  rotation: number; // in degrees: 0, 90, 180, 270
}

export default function SpatialPlanner() {
  const products = productsData.products;
  const [placedObjects, setPlacedObjects] = useState<PlacedObject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  const gridRef = useRef<HTMLDivElement>(null);
  const dragInfo = useRef<{ id: string; startX: number; startY: number; itemX: number; itemY: number } | null>(null);

  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");
  const [castShadows, setCastShadows] = useState(true);
  const [plannerLightAngle, setPlannerLightAngle] = useState(135);

  // Load sample initial setup and start gallery sound hum
  useEffect(() => {
    setPlacedObjects([
      { id: "init-1", slug: "monolith-console-table-travertine", x: 120, y: 150, rotation: 0 },
      { id: "init-2", slug: "monolith-lounge-chair-basalt", x: 380, y: 220, rotation: 90 },
    ]);

    const { startGallerySound, stopGallerySound } = require("@/utils/haptics");
    startGallerySound();

    const handleUnitChange = () => {
      const u = localStorage.getItem("unit_system") as "metric" | "imperial";
      if (u) setUnitSystem(u);
    };
    window.addEventListener("unit-system-change", handleUnitChange);
    handleUnitChange();

    return () => {
      window.removeEventListener("unit-system-change", handleUnitChange);
      stopGallerySound();
    };
  }, []);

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

  const applyPreset = (type: "entrance" | "dining" | "lounge") => {
    playPluck(1150);
    if (type === "entrance") {
      setPlacedObjects([
        { id: "e1", slug: "monolith-console-table-travertine", x: 120, y: 160, rotation: 0 },
        { id: "e2", slug: "monolith-lounge-chair-basalt", x: 420, y: 180, rotation: 270 }
      ]);
    } else if (type === "dining") {
      setPlacedObjects([
        { id: "d1", slug: "010-dining-table", x: 200, y: 150, rotation: 0 },
        { id: "d2", slug: "003-counter-stool", x: 220, y: 80, rotation: 180 },
        { id: "d3", slug: "003-counter-stool", x: 300, y: 80, rotation: 180 },
        { id: "d4", slug: "003-counter-stool", x: 220, y: 260, rotation: 0 },
        { id: "d5", slug: "003-counter-stool", x: 300, y: 260, rotation: 0 }
      ]);
    } else {
      setPlacedObjects([
        { id: "l1", slug: "007-lounge-chair", x: 140, y: 160, rotation: 90 },
        { id: "l2", slug: "007-lounge-chair", x: 380, y: 160, rotation: 270 },
        { id: "l3", slug: "monolith-side-table-basalt", x: 280, y: 200, rotation: 0 }
      ]);
    }
    setSelectedId(null);
  };

  const handleAddObject = (slug: string) => {
    const newObj: PlacedObject = {
      id: `obj-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      slug,
      x: 80,
      y: 80,
      rotation: 0
    };
    setPlacedObjects([...placedObjects, newObj]);
    setSelectedId(newObj.id);
    playPluck(1100);
  };

  const handleRemoveObject = (id: string) => {
    setPlacedObjects(placedObjects.filter((o) => o.id !== id));
    if (selectedId === id) setSelectedId(null);
    playPluck(800);
  };

  const handleRotateObject = (id: string) => {
    setPlacedObjects(
      placedObjects.map((o) => {
        if (o.id === id) {
          return { ...o, rotation: (o.rotation + 90) % 360 };
        }
        return o;
      })
    );
    playPluck(1050);
  };

  // Drag and drop event handlers
  const handleItemMouseDown = (e: React.MouseEvent, id: string, x: number, y: number) => {
    e.stopPropagation();
    setSelectedId(id);
    dragInfo.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      itemX: x,
      itemY: y
    };
    playPluck(950);
    
    document.addEventListener("mousemove", handleGlobalMouseMove);
    document.addEventListener("mouseup", handleGlobalMouseUp);
  };

  const handleGlobalMouseMove = (e: MouseEvent) => {
    if (!dragInfo.current || !gridRef.current) return;
    const info = dragInfo.current;
    
    const deltaX = e.clientX - info.startX;
    const deltaY = e.clientY - info.startY;

    // Calculate new position snapped to a 10px grid
    const snapSize = 10;
    const newX = Math.round((info.itemX + deltaX) / snapSize) * snapSize;
    const newY = Math.round((info.itemY + deltaY) / snapSize) * snapSize;

    // Constrain inside grid canvas bounds
    const rect = gridRef.current.getBoundingClientRect();
    const constrainedX = Math.max(0, Math.min(newX, rect.width - 120));
    const constrainedY = Math.max(0, Math.min(newY, rect.height - 120));

    setPlacedObjects(prev => 
      prev.map(o => (o.id === info.id ? { ...o, x: constrainedX, y: constrainedY } : o))
    );
  };

  const handleGlobalMouseUp = () => {
    if (dragInfo.current) {
      dragInfo.current = null;
      playPluck(1000);
    }
    document.removeEventListener("mousemove", handleGlobalMouseMove);
    document.removeEventListener("mouseup", handleGlobalMouseUp);
  };

  // Parse width/depth from raw dimensions e.g. "W104 H81 D36cm"
  const getObjectDims = (slug: string, rotation: number) => {
    const prod = products.find(p => p.slug === slug);
    if (!prod) return { w: 120, d: 80, label: "120x80cm" };
    
    const wMatch = prod.dimensions.match(/W(\d+)/i);
    const dMatch = prod.dimensions.match(/D(\d+)/i);
    const wVal = wMatch ? parseInt(wMatch[1], 10) : 100;
    const dVal = dMatch ? parseInt(dMatch[1], 10) : 60;
    
    // Swap width/depth if rotated by 90 or 270 degrees
    const isRotated = rotation === 90 || rotation === 270;
    const canvasScale = 1.3; // scale pixels per cm
    
    const isImperial = unitSystem === "imperial";
    const labelW = isImperial ? Math.round(wVal / 2.54) : wVal;
    const labelD = isImperial ? Math.round(dVal / 2.54) : dVal;
    const unitLabel = isImperial ? '"' : "cm";

    return {
      w: (isRotated ? dVal : wVal) * canvasScale,
      d: (isRotated ? wVal : dVal) * canvasScale,
      label: `${labelW} × ${labelD}${unitLabel}`
    };
  };

  return (
    <div className="w-full min-h-screen pt-[8.5rem] md:pt-[12rem] px-page-gutter pb-24 flex flex-col uppercase select-none">
      
      {/* Title Header */}
      <div className="border-b border-fg/10 pb-8 mb-12 flex justify-between items-end flex-wrap gap-4">
        <div>
          <span className="font-mono text-[1.2rem] opacity-45">(Space Planner Tool)</span>
          <h1 className="font-sans text-[4.8rem] md:text-[8rem] font-medium leading-none mt-2">Spatial Architect</h1>
        </div>
        <div className="font-mono text-[1.2rem] opacity-50 max-w-[30rem] leading-relaxed">
          Drag objects to arrange. Click an object to rotate by 90° or remove it from the floor plan layout.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_3fr] gap-12 items-start">
        
        {/* Left Side: Product Selector Deck */}
        <div className="border border-fg/10 p-6 rounded-sm bg-black/[0.005] flex flex-col gap-6 max-h-[70vh] overflow-y-auto">
          <span className="font-mono text-[1.1rem] opacity-40">(Object Inventory)</span>
          <div className="flex flex-col gap-4">
            {products.map((p) => {
              const mainVar = p.variants[0];
              return (
                <div key={p.slug} className="flex gap-4 items-center border-b border-fg/5 pb-4 last:border-b-0 last:pb-0">
                  <div className="w-16 aspect-[3/4] overflow-hidden bg-black/5 relative rounded-sm flex-shrink-0">
                    <img src={mainVar.imageUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-sans text-[1.3rem] font-semibold block truncate">{p.title}</span>
                    <span className="font-mono text-[1.0rem] opacity-40 block mt-1">{formatDims(p.dimensions)}</span>
                  </div>
                  <button
                    onClick={() => handleAddObject(p.slug)}
                    className="border border-fg/20 hover:border-fg py-2 px-3 font-mono text-[1.1rem] cursor-pointer hover:bg-fg hover:text-bg transition-colors"
                  >
                    [ Add ]
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center/Right: Interactive Layout Floor-grid */}
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center font-mono text-[1.1rem] opacity-50 px-2 flex-wrap gap-4 border-b border-fg/5 pb-2">
            <div className="flex gap-4 items-center">
              <span>Room Grid Floorplan (10cm snapped)</span>
              <div className="flex gap-2">
                <button
                  onClick={() => applyPreset("entrance")}
                  className="border border-fg/20 hover:border-fg px-2 py-0.5 text-[0.95rem] cursor-pointer bg-transparent text-fg"
                >
                  [Foyer]
                </button>
                <button
                  onClick={() => applyPreset("dining")}
                  className="border border-fg/20 hover:border-fg px-2 py-0.5 text-[0.95rem] cursor-pointer bg-transparent text-fg"
                >
                  [Dining]
                </button>
                <button
                  onClick={() => applyPreset("lounge")}
                  className="border border-fg/20 hover:border-fg px-2 py-0.5 text-[0.95rem] cursor-pointer bg-transparent text-fg"
                >
                  [Lounge]
                </button>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <button
                onClick={() => { setCastShadows(!castShadows); playPluck(1050); }}
                className="border border-fg/20 hover:border-fg px-2 py-0.5 text-[0.95rem] cursor-pointer bg-transparent text-fg"
              >
                [Shadows: {castShadows ? "ON" : "OFF"}]
              </button>

              {castShadows && (
                <div className="flex gap-2 items-center">
                  <span>Light Angle:</span>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="15"
                    value={plannerLightAngle}
                    onChange={(e) => {
                      setPlannerLightAngle(parseInt(e.target.value, 10));
                      playPluck(900 + parseInt(e.target.value, 10) * 0.5);
                    }}
                    className="w-24 accent-fg h-1 bg-fg/10 appearance-none cursor-pointer"
                  />
                </div>
              )}

              <span>Placed: {placedObjects.length}</span>
            </div>
          </div>

          <div
            ref={gridRef}
            className="w-full aspect-[4/3] max-w-[90rem] border border-fg/10 relative overflow-hidden rounded-sm bg-grid select-none"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(var(--fg-rgb, 0,0,0), 0.08) 1.5px, transparent 1.5px)",
              backgroundSize: "20px 20px"
            }}
          >
            {placedObjects.map((obj) => {
              const { w, d, label } = getObjectDims(obj.slug, obj.rotation);
              const prod = products.find(p => p.slug === obj.slug);
              const isSelected = selectedId === obj.id;

              const angleRad = (plannerLightAngle * Math.PI) / 180;
              const shadowDist = 12;
              const dx = Math.cos(angleRad) * shadowDist;
              const dy = Math.sin(angleRad) * shadowDist;

              return (
                <div key={obj.id}>
                  {/* 2D Shadow Block */}
                  {castShadows && (
                    <div
                      className="absolute bg-fg/[0.12] blur-[4px] rounded-sm pointer-events-none transition-all duration-300 z-0"
                      style={{
                        left: `${obj.x + dx}px`,
                        top: `${obj.y + dy}px`,
                        width: `${w}px`,
                        height: `${d}px`,
                      }}
                    />
                  )}

                  {/* Main Draggable Block */}
                  <div
                    onMouseDown={(e) => handleItemMouseDown(e, obj.id, obj.x, obj.y)}
                    className={`absolute rounded-sm p-3 flex flex-col justify-between border cursor-grab active:cursor-grabbing select-none transition-shadow ${
                      isSelected
                        ? "border-fg bg-fg/10 shadow-lg z-20"
                        : "border-fg/30 bg-bg/85 hover:border-fg/70 z-10"
                    }`}
                    style={{
                      left: `${obj.x}px`,
                      top: `${obj.y}px`,
                      width: `${w}px`,
                      height: `${d}px`,
                    }}
                  >
                  <div className="flex justify-between items-start font-mono text-[0.8rem] md:text-[0.9rem] opacity-40 pointer-events-none">
                    <span>{prod?.model || "OBJ"}</span>
                    <span>{label}</span>
                  </div>

                  <span className="font-sans text-[1.1rem] md:text-[1.2rem] font-semibold leading-none truncate pr-4 pointer-events-none">
                    {prod?.title.replace("Monolith ", "")}
                  </span>

                  {/* Actions overlay only on selection */}
                  {isSelected && (
                    <div className="absolute -top-10 right-0 flex gap-2 font-mono text-[0.9rem] bg-bg border border-fg px-2 py-0.5 rounded-sm shadow-md pointer-events-auto">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRotateObject(obj.id);
                        }}
                        className="hover:font-bold border-none bg-transparent cursor-pointer text-fg"
                        title="Rotate 90"
                      >
                        [R]
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveObject(obj.id);
                        }}
                        className="hover:font-bold text-red-500/80 hover:text-red-500 border-none bg-transparent cursor-pointer"
                        title="Delete"
                      >
                        [X]
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

            {placedObjects.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="font-mono text-[1.2rem] uppercase opacity-20">No objects added to layout grid.</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
