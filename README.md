# NOVA — Beyond Human Imagination

An ultra-premium cinematic landing page inspired by luxury sci-fi film
experiences and immersive AI launch sites. Built with **Vite + React + TypeScript**
and **Tailwind CSS v4**.

## Concept

Two synchronized space videos drive the entire experience:

- **Video 1 (`/videos/hero-idle.mp4`)** — a calm, autoplaying ambient loop that
  acts as the initial hero background.
- **Video 2 (`/videos/hero-scroll.mp4`)** — an 8-second cinematic progression
  that is **scroll-scrubbed**: scrolling down plays the video forward, scrolling
  up reverses it. Both videos share the same first frame so the transition is
  seamless.

A custom `useScrollProgress` hook tracks document scroll progress in `[0, 1]`,
and a small `requestAnimationFrame` loop in `CinematicBackground` lerps
`video.currentTime` toward the target time for cinematic smoothness.

## Layers

- Glassmorphism floating navbar (logo, links, "Log in", "Launch Experience").
- Hero composition: floating social-proof badge, oversized
  `cinematic-headline` gradient ("Beyond Human / Imagination"), subheading,
  glowing primary + secondary CTAs.
- Storytelling moments at 20% / 40% / 60% / 80% scroll that fade in/out.
- Atmospheric overlays — radial vignette, vertical gradient, blurred nebula
  glows, subtle film grain.
- Floating cosmic particles drifting upward.
- Scroll-progress rail in the right gutter.

## Scripts

```bash
npm install
npm run dev      # local dev server at http://localhost:5173
npm run build    # type-check + production build to dist/
npm run lint     # ESLint (typed config)
npm run preview  # preview the production build
```

## Project layout

```
src/
  App.tsx
  main.tsx
  index.css                     # Tailwind v4 + custom keyframes & headline gradient
  hooks/useScrollProgress.ts    # document scroll → [0, 1] with rAF lerp
  components/
    CinematicBackground.tsx     # idle + scroll-scrubbed videos, vignette, nebula glows
    Hero.tsx                    # badge, headline, subhead, CTAs
    Navbar.tsx                  # glass pill nav
    Particles.tsx               # drifting cosmic dust
    ScrollProgressRail.tsx      # right-gutter journey rail
    StorytellingMoments.tsx     # cinematic captions at 20/40/60/80%
    CinematicFooter.tsx         # closing scene
public/videos/
  hero-idle.mp4                 # Video 1 — looping ambient
  hero-scroll.mp4               # Video 2 — scroll-controlled progression
```
