# ✦ THIRD STUDIO — Furniture & Collectible Design

An ultra-premium, high-fidelity responsive digital catalog and design system built for **Third Studio** using **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Lenis**, and **Framer Motion**.

---

## ✦ Core Design Architecture & Aesthetics

- **Geological Design System**: Sleek HSL-tailored monochrome theme with system dark/light mode persistence and toggles.
- **Bespoke Typographic System**: Localized web fonts self-hosted for offline performance:
  - _Neue Haas Grotesk Display Pro_ (Roman & Medium)
  - _ABC Monument Grotesk Mono_ (Medium)
- **Local Media Depot**: Over 120 high-resolution geological and artisan photographs self-hosted locally within the public folder.

---

## ✦ Key Interaction Features

### 1. Interactive WebGL 3D Viewer

- Real-time procedural stone carving simulator utilizing **Three.js** canvas overlays on dynamic details pages.
- Real-time controls to adjust vertex noise displacement scale (representing rough vs. smooth carvings) and light angle sliders.

### 2. Dynamic USDZ Interceptor Room

- Dynamic routes catching direct `.usdz` model requests in standard desktop browsers (e.g., `/assets/models/007-lounge-chair.usdz`).
- Intercepts raw file downloads and converts them into a fullscreen **Interactive 3D WebGL Showroom** featuring object specifications, shader tuners, mobile iOS AR Quick Look trigger anchors, and offline USDZ download handles.

### 3. Room Acoustics Echo Simulator

- Dynamic acoustic sweep reverb simulator built with native browser **Web Audio API** oscillators.
- Automatically calculates and graphs echo absorption decay rates in seconds based on material selections (Lava Rock, Travertine, Walnut, White Oak).

### 4. Interactive Spatial Room Planner

- Custom grid canvas where users can drag, rotate, and place furniture blocks.
- Real-time **2D Shadow Projector** rendering dynamic shadow offset ranges and blur values linked to light direction sliders.
- Preset room layout templates for _Foyer_, _Dining_, and _Lounge_ arrangements.

### 5. Localized Video Diaries

- Three distinct HTML5 looping `<video>` streams (stone splitting, stone sculpting, cargo warehouse logistics) hosted locally inside hovered logbook cards on the homepage.
- Styled with CRT scanlines, vignette framing, live timecode frames, and flashing recording status.

### 6. Interactive Sound Haptics

- Natively synthesized pluck and click sound feedback using browser audio oscillators (with a navigation-bar Sound On/Off controller).

### 7. Custom Micro-Interactions

- Contextual cursor tracking mouse coordinates (labels: `Explore`, `Close`, `Dbl-Click to Expand`).
- Curtain page wipe animation on page navigation.
- Persisted Swatches Sample Request forms with logging.
- Global collector placement map coordinates plotter (Soho, Geneva, Minato).

---

## ✦ Installation & Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the local development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` (or the fallback port shown in console) to view.

3. Compile the optimized production build:
   ```bash
   npm run build
   ```

---

## ✦ Tech Stack

- **Framework**: Next.js 14.2.5 (App Router, React 18)
- **Engine**: Three.js (WebGL rendering)
- **Audio API**: HTML5 Web Audio API
- **Styling**: Tailwind CSS & CSS Custom Properties
- **Motion**: Lenis (Smooth scroll) & Framer Motion

With ❤️ from Third Studio & Jayasriraam.
