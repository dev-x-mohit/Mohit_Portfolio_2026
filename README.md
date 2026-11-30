# Mohit Lakhara — Portfolio (Moiré Orbit Field)

Next.js (App Router) + TypeScript + Tailwind v4 + Framer Motion + React Three Fiber.

## Tunable Constants

| Constant | Default | Location | Description |
| --- | --- | --- | --- |
| `DOT_GAP_DESKTOP` | `26` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Dot grid spacing in px on desktop |
| `DOT_GAP_MOBILE` | `32` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Dot grid spacing in px below `768px` |
| `DOT_RADIUS` | `1.5` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Base dot radius in px |
| `DOT_OPACITY` | `0.22` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Base ink dot opacity |
| `CURSOR_RADIUS` | `160` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Cursor repulsion & growth radius in px |
| `PEACH_INNER_RATIO` | `0.45` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Inner fraction of `CURSOR_RADIUS` that turns solid peach |
| `CURSOR_LERP` | `0.15` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Dot field cursor smoothing factor |
| `BACKDROP_DPR_CAP` | `1.5` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Canvas 2D devicePixelRatio cap |
| `MOIRE_RING_COUNT` | `34` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Concentric ink rings per set |
| `MOIRE_BASE_RADIUS` | `70` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Innermost Moiré ring radius |
| `MOIRE_RADIUS_STEP` | `14` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Radial step between Moiré rings |
| `MOIRE_DRIFT_RANGE_PX` / `--moire-drift-range` | `22px` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) / [globals.css](app/globals.css) | Horizontal drift amplitude (`-22px` to `+22px`) |
| `MOIRE_DRIFT_DURATION_S` / `--moire-drift-duration` | `16s` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) / [globals.css](app/globals.css) | Moiré drift cycle duration (`ease-in-out alternate`) |
| `SUN_RADIUS` | `270` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Solid peach sun radius in SVG units |
| `SUN_SLICE_BAR_HEIGHT` | `11` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Horizontal mask cut height in px |
| `SUN_SLICE_PERIOD` | `44` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) | Vertical repeat period of sun cuts in px |
| `SUN_SLICE_DURATION_S` / `--sun-slice-duration` | `2.4s` | [HeroBackdrop.tsx](components/HeroBackdrop.tsx) / [globals.css](app/globals.css) | Sun slice upward scroll duration (`linear infinite`) |
| `RIBBON_BASE_SPEED` | `48` | [Ribbon.tsx](components/Ribbon.tsx) | Base marquee speed in px/s |
| `RIBBON_VELOCITY_MULTIPLIER` | `0.28` | [Ribbon.tsx](components/Ribbon.tsx) | Scroll velocity boost factor on ribbon |
| `RIBBON_TILT_DEG` | `-3` | [Ribbon.tsx](components/Ribbon.tsx) | Ribbon rotation angle in degrees |
| `MAGNETIC_STRENGTH` | `0.28` | [MagneticButton.tsx](components/MagneticButton.tsx) | Magnetic pointer pull factor |
| `DPR_CAP` | `1.75` | [Globe.tsx](components/Globe.tsx) | R3F Canvas devicePixelRatio cap |
| `SATELLITE_PROXIMITY_RADIUS` | `280` | [Globe.tsx](components/Globe.tsx) | Pointer distance in px to boost satellite speed |
| `SATELLITE_MAX_BOOST` | `2.6` | [Globe.tsx](components/Globe.tsx) | Maximum satellite orbital speed multiplier |

## Development

```bash
npm run dev
npm run lint
npm run build
```

## `/about` — Kinetic Manifesto

Zero 3D/WebGL page built with Next.js App Router, TypeScript, GSAP (`ScrollTrigger`, `Draggable`, `InertiaPlugin`), Lenis, and View Transitions API.

### Editing Content
- All copy, experience cards, stack layers, principles, live status rows, and contact links live in [`components/about/about.data.ts`](components/about/about.data.ts) (`ABOUT_DATA`).
- Design tokens and chapter motion styles live in [`components/about/about.css`](components/about/about.css).

### Tunable Constants (`ABOUT_TUNABLES` in `components/about/about.data.ts`)

| Constant | Default | Description |
| --- | --- | --- |
| `scrollScrub` | `0.75` | GSAP ScrollTrigger scrub smoothing (seconds) |
| `marqueeSpeedPx` | `65` | Hero marquee base speed (px/s) |
| `marqueeMaxSkewDeg` | `8` | Max hero marquee skew on fast scroll (deg) |
| `cursorLag` | `0.16` | Custom cursor ring lerp factor |
| `heroWeightBase` / `heroWeightDelta` | `500` / `300` | Variable font weight shift range on cursor proximity |
| `splitFlapIntervalMs` | `20000` | Split-flap alternate line cycle interval (ms) |
| `pileIdleTidyMs` | `3000` | Principles pile auto-tidy idle timeout (ms) |
| `ctaMagnetRadiusPx` / `ctaMagnetMaxPx` | `80` / `12` | Primary CTA magnetic pull radius & max offset (px) |

### Tools & MCPs Used
- **Context7 MCP** (`/websites/gsap`, `/darkroomengineering/lenis`): Verified GSAP `ScrollTrigger` (`pin`, `invalidateOnRefresh`, `matchMedia`), `Draggable` + `InertiaPlugin` (`inertia`, `bounds`, `onDragEnd`), `SplitText`, and Lenis `ScrollTrigger.update` integration.
- **`li-human` skill** (`humanize.py`, `detect.py`): Verified all `/about` copy for zero AI slop, zero machine fingerprint characters, and human burstiness/voice score (`74.7 PASS`).
- **TypeScript (`tsc --noEmit`), ESLint (`npm run lint`), Next.js (`npm run build`)**: Verified strict types, lint rules, and production bundle compilation.
- **Playwright MCP**: Verified `/about` rendering, console/hydration cleanliness, responsive layout across `375`, `390`, `768`, `1024`, `1440`, and `1920` widths, keyboard navigation, and `prefers-reduced-motion`.
