# Wanderlust — 3D Animated Luxury Travel Platform

A responsive React + TypeScript + Three.js travel platform featuring interactive 3D WebGL globes, 3D tilt destination cards, multi-stop trip planning, and complete booking/wishlist state persistence.

## Quick Start

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```

## Project Structure

- `src/three/HeroEarth.tsx` — Procedural 3D Earth with atmospheric Fresnel shell, cloud layer, orbiting aircraft, and mouse parallax.
- `src/three/InteractiveRouteGlobe.tsx` — Clickable 3D route globe with destination beacons and Bezier flight arcs.
- `src/components/DestinationCard.tsx` — Pointer-tracked 3D tilt destination card with wishlist and share actions.
- `src/data/travelData.ts` — Curated dataset of 10 destinations, 4 escorted tours, and 6 partner hotels.
- `src/App.tsx` — Complete multi-view application (Home, Destinations, Destination Details, Plan Trip, Tours, Tour Details, Hotels, About, Contact, Login/Signup).
