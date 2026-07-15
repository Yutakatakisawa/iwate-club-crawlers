# Motorace — Scroll-Scrubbed Motorcycle Landing Hero

A cinematic, scroll-scrubbed motorcycle landing hero for the brand **Motorace**, featuring two full-viewport background videos (an ambient loop at the top that hands off to a scroll-controlled scrub video), a typewriter headline, a physics-draggable CTA, and a scroll-synced vertical model navigator.

## Tech stack
- React (client component, `"use client"`)
- Tailwind CSS for all styling
- `framer-motion` — entrance animations, `AnimatePresence` for preloader + mobile drawer, and `drag` for the draggable CTA button
- `lucide-react` — icons: `Search`, `Star`, `ShoppingBag`, `Menu`, `X`, `Volume2`, `VolumeX`, `ChevronRight`

## Fonts & global styles
Import two Google fonts (Anybody + Inter).
- Headline + spec numbers: **Anybody**, weight 400, condensed-display feel.
- All UI text (nav, labels, buttons, spec labels): **Inter**, weights 400–600.
- Accent color throughout: `#FC4F09` (orange). Base background: `neutral-950` (`#0A0A0A`). Text selection highlight: orange bg / white text.

## Section container
- Outer wrapper: `position: relative`, `min-height: 350vh` (creates scroll space so the scrub video plays through), `bg-neutral-950`, white text, default font Inter.
- Inside is a `fixed inset-0 w-full h-screen` viewport layer with `pointer-events-none` and `z-10` that holds the videos, nav, center content and footer as a `flex flex-col justify-between` stack. Interactive children re-enable `pointer-events-auto`.

## Structure, section by section

### 1. Preloader (AnimatePresence, shown until ready)
- Fullscreen `fixed inset-0 z-50` centered flex column on `neutral-950`.
- Motorace SVG logo (`w-48`), scale-in from 0.8.
- A `w-48 h-[2px]` neutral-800 track with an orange fill bar animating width 0% → 100% over 1.5s `easeInOut`.
- Caption: "Initializing Motorace..." uppercase, tracking `0.2em`, `text-neutral-400`, fades to opacity 0.6.
- Preloader exits (fade out 0.8s) once both videos load, plus a 1.2s polish delay; a hard 4s fallback timer forces ready.

### 2. Background videos (absolute inset-0, z-0)
- **Video 1** (ambient loop): `autoPlay loop muted playsInline`, `object-cover`, visible only when `scrollPercent === 0` (opacity 1), else opacity 0. Transitions opacity over 500ms.
- **Video 2** (scroll scrub): NOT autoplaying; its `currentTime` is set to `scrollPercent * duration` on scroll. Opacity 0 at top, 1 once scrolling.
- Radial gradient overlay on top for text readability: `radial-gradient(circle, transparent 0%, rgba(10,10,10,0.2) 60%, rgba(10,10,10,0.6) 100%)`.

### 3. Top nav (motion.header)
- Padding `px-6 md:px-[64px] py-6`, flex justify-between, gradient `from-black/50 to-transparent`.
- Left: Motorace logo (`w-[100px] h-[46px] md:w-[130px] md:h-[60px]`), hover `scale-105`.
- Center nav (lg+): links MODELS / PRODUCTS / ACCESSORIES / ABOUT US, `text-[16px] xl:text-[20px] text-white/80` uppercase, animated orange underline (`after:` pseudo, width 0 → full on hover).
- Right (md+): Search, Star, ShoppingBag icons (`26px`), ShoppingBag has an orange `1` badge.
- Mobile (below lg): round black/40 mute toggle + hamburger toggle.

### 4. Center content (flex-1, lg:grid-cols-12)
- **Left (col-span-7):** typewriter H1 in Anybody, `text-[36px] … lg:text-[74px]`, leading 130%, tracking `-2.85px` at lg. Types "Faster." then "Everywhere." one char every 100ms, starting 0.3s after ready, with a blinking orange `|` caret during typing.
- Draggable CTA below: orange `#FC4F09` block, `h-12 lg:h-[60px] min-w-[200px] lg:min-w-[260px]`, `drag` with `dragConstraints` to the container, `dragElastic 0.05`, `dragMomentum false`, `whileDrag scale 1.05`. Text flips 3D on hover: front "BOOK A TESTRIDE" rotates out (`translateY(-100%) rotateX(-90deg)`), back "LET'S GO!" rotates in.
- **Right (col-span-5):** vertical model navigator. Label "SELECT MODEL:", then buttons COLORS / ENGINE / ACCESSORIES / EXHAUST / HERORS, `text-[16px] sm:text-[20px] lg:text-[24px]`. Active item is white/medium/scaled with an orange indicator bar; inactive is `text-white/30`. Clicking scrolls to that section's percent (0.2 / 0.4 / 0.6 / 0.8 / 1.0). Active item is auto-set by scroll position.

### 5. Bottom footer (motion.footer)
- Gradient `from-black/60 to-transparent`, centered spec row `max-w-[1096px]`, gaps up to `lg:gap-[96px]`.
- Three specs, each a stacked label (Inter, `md:text-[24px]`, white/80) + value (Anybody, `md:text-[52px]`, white): **Capacity: 2163CC** (counts up, comma format), **Engine: V-Twin**, **Top speed: 855 mph** (counts up). Thin `w-[1px] h-8 md:h-12 bg-white/15` dividers between (hidden below sm).
- Absolute bottom-right (md+): pill mute toggle that expands a label ("Play sound" / "Mute sound") on hover.

### 6. Mobile drawer (AnimatePresence)
- Fullscreen `fixed inset-0 z-40 bg-neutral-950/95`, slides from `y:-50`. Close button top-right. Large uppercase nav links, a 2-col grid of section shortcuts with ChevronRight, and a footer row of icons + "© 2026 Motorace Inc.".

### Scroll behavior (signature)
```js
const scrollY = window.scrollY;
const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
const percent = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
if (video2Ref.current && video2Ref.current.duration) {
  video2Ref.current.currentTime = percent * video2Ref.current.duration;
}
```
Use `video2Time` to hide UI while the bike model animates mid-scroll: `shouldHide = video2Time > 2.5 && video2Time < 6.4` (headline, CTA, navigator, mute pill fade+scale out); `shouldHideLate = video2Time > 2.7 && video2Time < 6.4` (nav + spec row).

## Assets
- Logo: inline Motorace SVG (self-contained).
- Ambient loop video: `/videos/motorace-ambient.mp4`
- Scroll scrub video: `/videos/motorace-scrub.mp4`

## Animations
- Preloader: logo scale 0.8→1 (0.5s), progress bar width 0→100% (1.5s easeInOut), caption fade to 0.6, exit fade 0.8s easeInOut.
- Header entrance: `y:-100→0`, delay 0.2s, 0.8s easeOut.
- Navigator entrance: `x:100→0`, delay 1.0s, 0.8s easeOut.
- Footer entrance: `y:50→0`, delay 1.2s, 0.8s easeOut.
- Typewriter: 100ms per char, blinking caret via `animate-pulse`.
- CTA text 3D flip: `transform` + `opacity` transition 500ms `ease-out`.
- Count-up numbers: custom `requestAnimationFrame` easing `1 - Math.pow(2, -10 * progress)` over 2.5s.

## Responsive behavior
- **< lg:** center nav hidden; right icons hidden below md; mobile mute + hamburger shown; model navigator becomes a horizontal wrap row; headline scales down to `text-[36px]`.
- **sm+:** spec dividers appear; spec text grows.
- **md+:** desktop icon row + expanding mute pill appear; padding grows to `px-[64px]`.
- **lg+:** 12-col grid layout, vertical navigator with orange indicator bars, largest type.

## Key design principles
- Cinematic dark theme with a single orange accent (`#FC4F09`).
- Scroll IS the timeline — the scrub video is driven directly by scroll percent.
- Fixed viewport UI with generous scroll space (350vh) behind it.
- UI intelligently hides during the mid-scroll product reveal.
- Premium preloader gates the experience until media is ready.

## Common mistakes to avoid
- Do NOT autoplay Video 2 — its `currentTime` must be scroll-driven only.
- Do NOT drop the 350vh min-height or the scroll scrub has nowhere to run.
- Keep both videos `object-cover` and mutually exclusive via opacity (never both visible).
- Preserve `pointer-events-none` on the fixed layer and re-enable per interactive child.
- Null-check all video refs before touching `.currentTime` / `.duration`.

## Page title
Motorace — Faster. Everywhere.

## Integration (build-safety)
- Add this section as a **new** component file with a unique name. Don't edit or overwrite any existing file except to add its import and render it.
- Render it in `app/page.tsx`.
- If no project exists, create a minimal React + Tailwind app; if one exists, use it as-is.
- Keep it self-contained: scope its fonts and any resets to this section; never set global `body`/`html`/`*` styles or a global font.
- Install only the libraries this section names.
