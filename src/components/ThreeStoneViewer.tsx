"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface ThreeStoneViewerProps {
  material: string; // "Lava Rock" | "Travertine" | "Oak" | "Walnut" etc.
  noiseScale?: number;
  lightAngle?: number;
}

export default function ThreeStoneViewer({ material, noiseScale = 0.08, lightAngle = 45 }: ThreeStoneViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // Detect WebGL support
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!ctx) {
        setIsSupported(false);
        return;
      }
    } catch (e) {
      setIsSupported(false);
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;

    // Create scene, camera, renderer
    const scene = new THREE.Scene();
    scene.background = null; 

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 500;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    // Build procedural deformed stone mesh
    const geometry = new THREE.BoxGeometry(1.5, 2.3, 0.8, 20, 20, 20);
    
    // Apply displacement noise to simulate hand-carved organic texture
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      // Procedural noise formula
      const noise = 
        Math.sin(x * 3.5) * Math.cos(y * 3.5) * Math.sin(z * 3.5) * noiseScale +
        Math.sin(y * 8.0) * Math.cos(z * 8.0) * 0.03 +
        Math.sin(x * 16.0) * 0.01;

      pos.setX(i, x + x * noise);
      pos.setY(i, y + y * noise);
      pos.setZ(i, z + z * noise);
    }
    geometry.computeVertexNormals();

    // Determine material parameters based on current variant selections
    let stoneColor = 0x242424; // lava rock default
    let roughness = 0.95;
    let metalness = 0.05;

    const matLower = material.toLowerCase();
    if (matLower.includes("travertine")) {
      stoneColor = 0xd8cca8; // beige warm cream
      roughness = 0.9;
    } else if (matLower.includes("walnut")) {
      stoneColor = 0x483424; // deep chocolate wood
      roughness = 0.7;
    } else if (matLower.includes("oak")) {
      stoneColor = 0xb49a78; // warm light oak
      roughness = 0.75;
    } else if (matLower.includes("marble") || matLower.includes("viola")) {
      stoneColor = 0xefebd8; // white marble base
      roughness = 0.3;
      metalness = 0.1;
    }

    const stoneMaterial = new THREE.MeshStandardMaterial({
      color: stoneColor,
      roughness,
      metalness,
      flatShading: true, // adds brutalist faceted stone carve look!
    });

    const mesh = new THREE.Mesh(geometry, stoneMaterial);
    scene.add(mesh);

    // Dramatic studio lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    // Dynamic angle directional key lighting
    const lightAngleRad = (lightAngle * Math.PI) / 180;
    const keyLight = new THREE.DirectionalLight(0xfff7e8, 2.0);
    keyLight.position.set(Math.cos(lightAngleRad) * 4, 5, Math.sin(lightAngleRad) * 4);
    scene.add(keyLight);

    // Bottom-Right Cool Rim Light
    const rimLight = new THREE.DirectionalLight(0xe0ebff, 1.5);
    rimLight.position.set(-4, -3, -2);
    scene.add(rimLight);

    // Dynamic rotation controls
    let isDragging = false;
    let targetRotationX = 0;
    let targetRotationY = 0;
    let previousMousePosition = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      targetRotationY += deltaX * 0.007;
      targetRotationX += deltaY * 0.007;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    // Touch event handlers for mobile
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - previousMousePosition.x;
      const deltaY = e.touches[0].clientY - previousMousePosition.y;

      targetRotationY += deltaX * 0.008;
      targetRotationX += deltaY * 0.008;

      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    canvas.addEventListener("touchstart", onTouchStart);
    canvas.addEventListener("touchmove", onTouchMove);
    canvas.addEventListener("touchend", onMouseUp);

    // Render loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();

      // Smooth slow auto-rotation if the user is not interacting
      if (!isDragging) {
        targetRotationY += 0.003;
      }

      // Smoothly interpolate rotation (lerping)
      mesh.rotation.y += (targetRotationY - mesh.rotation.y) * 0.08;
      mesh.rotation.x += (targetRotationX - mesh.rotation.x) * 0.08;

      // Slight breathing animation on the Y axis
      mesh.position.y = Math.sin(elapsed * 1.5) * 0.05;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Handle resizing
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchend", onMouseUp);
      renderer.dispose();
      geometry.dispose();
      stoneMaterial.dispose();
    };
  }, [material, noiseScale, lightAngle]);

  if (!isSupported) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black/5 font-mono text-[1.2rem] uppercase opacity-55">
        [3D Preview Context Unavailable]
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full relative cursor-grab active:cursor-grabbing">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <span className="absolute bottom-4 left-4 font-mono text-[1rem] uppercase tracking-wider opacity-30 pointer-events-none select-none">
        Drag to orbit / {material}
      </span>
    </div>
  );
}
