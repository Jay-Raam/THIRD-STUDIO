"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { playPluck } from "@/utils/haptics";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  gravity: number;
  color: string;
}

export default function NotFound() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasCrumbled, setHasCrumbled] = useState(false);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const container = containerRef.current;
    let width = container.clientWidth || 400;
    let height = 300;
    canvas.width = width;
    canvas.height = height;

    // Stone dimensions
    const stoneW = 160;
    const stoneH = 220;
    let stoneX = (width - stoneW) / 2;
    let stoneY = (height - stoneH) / 2;

    // Hover state
    let isHovering = false;

    // Physics parameters
    let particles: Particle[] = [];
    let isCrumbled = false;

    const crumbleStone = (clickX: number, clickY: number) => {
      if (isCrumbled) return;
      isCrumbled = true;
      setHasCrumbled(true);
      playPluck(500, 0.25); // low frequency crumbling sound

      // Generate grid of particles representing the split stone
      const cols = 16;
      const rows = 22;
      const pW = stoneW / cols;
      const pH = stoneH / rows;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = stoneX + c * pW;
          const py = stoneY + r * pH;

          // Velocity vectors dispersing outward from click coordinate origin
          const angle = Math.atan2(py - clickY, px - clickX) + (Math.random() - 0.5) * 0.5;
          const speed = Math.random() * 6 + 2;

          particles.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - Math.random() * 3, // launch upwards slightly
            size: pW * 1.1,
            gravity: 0.25,
            // Vary colors slightly to mimic travertine texture
            color: `hsl(38, 12%, ${50 + Math.random() * 20}%)`,
          });
        }
      }
    };

    // Render loop
    let animationFrameId: number;
    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.03;

      if (!isCrumbled) {
        // Draw floating unbroken stone monolith
        const floatY = Math.sin(time) * 6;
        stoneY = (height - stoneH) / 2 + floatY;

        ctx.fillStyle = "rgba(100, 100, 100, 0.05)";
        ctx.fillRect(stoneX - 4, stoneY - 4, stoneW + 8, stoneH + 8); // outer halo

        // Travertine cream color
        ctx.fillStyle = isHovering ? "hsl(38, 15%, 55%)" : "hsl(38, 12%, 64%)";
        ctx.fillRect(stoneX, stoneY, stoneW, stoneH);

        // Core text outline inside stone
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.font = "bold 14px monospace";
        ctx.textAlign = "center";
        ctx.fillText("OBJECT", stoneX + stoneW / 2, stoneY + stoneH / 2 - 10);
        ctx.fillText("404", stoneX + stoneW / 2, stoneY + stoneH / 2 + 15);
      } else {
        // Physics update and render particles
        particles.forEach((p) => {
          p.vy += p.gravity;
          p.x += p.vx;
          p.y += p.vy;

          // Collision boundaries with canvas ground
          if (p.y > height - p.size) {
            p.y = height - p.size;
            p.vy = -p.vy * 0.3; // bounce
            p.vx *= 0.85; // friction
          }

          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // Mouse events
    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (!isCrumbled) {
        isHovering = (mx >= stoneX && mx <= stoneX + stoneW && my >= stoneY && my <= stoneY + stoneH);
      }
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      if (!isCrumbled && isHovering) {
        crumbleStone(clickX, clickY);
      }
    };

    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("click", onClick);

    // Resizing
    const handleResize = () => {
      width = container.clientWidth || 400;
      canvas.width = width;
      stoneX = (width - stoneW) / 2;
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("click", onClick);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="w-full min-h-screen flex flex-col justify-center items-center px-page-gutter py-24 select-none">
      <div className="max-w-[50rem] w-full text-center flex flex-col items-center">
        <span className="font-mono text-[1.2rem] uppercase opacity-40 mb-2">
          (Error Code)
        </span>
        <h1 className="font-sans text-[4.8rem] md:text-[6.4rem] uppercase font-semibold leading-none mb-12">
          404: Lost Object
        </h1>

        {/* Interactive Physics Canvas Container */}
        <div ref={containerRef} className="w-full aspect-[4/3] max-w-[40rem] relative flex items-center justify-center mb-12 overflow-hidden border border-fg/5 rounded-sm bg-black/[0.01]">
          <canvas ref={canvasRef} className="w-full h-full block cursor-pointer" />
        </div>

        <p className="font-sans text-[1.6rem] uppercase tracking-wide opacity-80 leading-relaxed mb-12">
          {hasCrumbled 
            ? "The physical coordinates of this stone object have crumbled to dust."
            : "Click the stone monolith to split its structure and reveal dynamic geological decay."}
        </p>

        <Link
          href="/products"
          onClick={() => playPluck(1050)}
          onMouseEnter={() => playPluck(850)}
          data-magnetic
          className="border border-fg py-4 px-8 font-mono text-[1.2rem] uppercase hover:bg-fg hover:text-bg transition-colors"
        >
          Return to Index
        </Link>
      </div>
    </div>
  );
}
