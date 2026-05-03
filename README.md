# ASTRA · Earth Pulse

An interactive, all-in-one cosmic dashboard that visualizes live natural events
on Earth using NASA's [EONET](https://eonet.gsfc.nasa.gov/) (Earth Observatory
Natural Event Tracker) API.

A 3D rotating Earth, animated starfield, glassmorphism UI, category filters,
and a detail panel — built with React + TypeScript + Tailwind, powered by
`globe.gl` (three.js under the hood) and `framer-motion` for buttery
transitions.

## Features

- Real-time NASA EONET v3 events plotted on an interactive 3D globe
- Auto-rotating Earth with mouse-drag, zoom and click-to-focus pulses
- Category filters with live counts (wildfires, storms, volcanoes, floods …)
- Search across event titles, categories and source feeds
- Animated starfield + parallax aurora background
- Animated stat counters (total events, sources, top category)
- Glassmorphism detail panel with NASA source links
- Responsive layout, prefers-reduced-motion friendly

## Tech stack

- [Vite](https://vite.dev/) + React 19 + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [`globe.gl`](https://github.com/vasturiano/globe.gl) for the 3D Earth
- [`framer-motion`](https://www.framer.com/motion/) for animations
- NASA EONET v3 REST API (no key required)

## Getting started

```bash
npm install
npm run dev      # start dev server on http://localhost:5173
npm run build    # type-check + production build
npm run preview  # preview the build output
npm run lint     # run ESLint
```

## API

The app calls these public NASA endpoints — no API key required:

- `GET https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=60&limit=350`
- `GET https://eonet.gsfc.nasa.gov/api/v3/categories`

See the wrapper in [`src/api/eonet.ts`](src/api/eonet.ts).

## Project structure

```
src/
├── api/            NASA EONET fetch helpers + types
├── components/     React UI (globe, header, filters, list, detail panel…)
├── hooks/          Data hooks (useEonetEvents)
├── lib/            Visual metadata (category colors, emojis…)
├── App.tsx         Top-level layout
├── index.css       Tailwind + cosmic styles
└── main.tsx        Entrypoint
```

## Credits

- Earth textures: [`three-globe`](https://github.com/vasturiano/three-globe)
  example assets (NASA Visible Earth)
- Data: [NASA EONET](https://eonet.gsfc.nasa.gov/)
