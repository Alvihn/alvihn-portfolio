# V3.1 Hero — Alignment + System Startup

Fixes the two problems spotted in the V3 screenshot.

## Typography
- `INTELLIGENT` is rendered as one typographic object, so natural kerning and baseline alignment are preserved.
- Its entrance is a clean left-to-right clip reveal instead of per-letter motion.
- The violet/blue sweep travels across the whole word, not clipped per letter.
- `I BUILD` and `SYSTEMS.` keep individual-letter motion.
- `INTELLIGENT`'s floating motion is more restrained.

## Background startup sequence
The canvas now wakes up instead of simply always moving:

| Time        | Stage                                         |
|-------------|-----------------------------------------------|
| 0.0s        | Central field ignition                        |
| 0.4s        | Expanding intelligence ring                   |
| 0.6s–1.8s   | Network nodes establish (centre outward)      |
| 1.2s–2.0s   | Connections come alive                        |
| ~2.1s       | SYSTEM ONLINE indicator appears               |
| 2.6s+       | Data pulses begin travelling                  |

Cursor interaction activates once connections are established. Reduced-motion users skip the sequence.

## Housekeeping
- Removed deprecated `baseUrl` from `tsconfig.json` (blocked `npm run build`).
- Fixed the "Selected Systems" section label, which wasn't rendering its text.
- Typed Framer Motion variants so the production type check passes.

## INTELLIGENT — current instead of gradient
- The gradient sweep is gone. The word is drawn as an SVG outline over an invisible HTML copy, which keeps the layout.
- Two light pulses travel along every letter's outline: a violet one and a faster blue one going the other way, like current running through a circuit. They start once the system comes online (~2.1s).
- Reduced-motion users see the plain outline.

## Copy pass
Short sentences, strong verbs; show the thinking instead of claiming it. Headlines kept; supporting copy rewritten in the hero, intro, Systems, project cards, Toolbox, Philosophy (step questions), Evolution, System Mode, Contact, footer and meta description.

## System Mode → What I'm building toward
- Removed System Mode: it linked to the same three projects as Selected Systems.
- New `Direction` section in the same slot (after Evolution, before Contact), so the page reads past → future → contact.
- Five stages on a vertical spine with a signal travelling down it: AI Agents → Automation → Operational Intelligence → Decision Systems → Intelligent Infrastructure.
- The middle three stages link to the project that grounds them (Agri-Finance, Knowledge Engine, Micro-Lending); the first is marked EXPLORING and the last NEXT.
- Contact links now point to the real GitHub and LinkedIn profiles.

## Toolbox → interactive system map
- Tools sit in labelled layers (Interface → Logic → Systems → Data), echoing "Build in layers".
- Each tool is wired to the systems that use it. Links are derived from `technologies` in `src/data/projects.ts`, so adding a tool to a project updates the map automatically.
- Hover/focus a tool: its links light up with current flowing into each system; the rest of the map dims.
- Click a system (hub or filter chip): pins its full stack.
- Detail panel: how each tool is used, links to the case studies; default state shows tools / systems / connections counts.
- Buttons throughout, so it works with the keyboard; phones get a zig-zag layout so labels don't collide; reduced-motion hides the flowing current.

### Stack corrections + layout fixes
- Next.js is Knowledge Engine-only. Agri-Finance is Spring Boot + Angular + PostgreSQL. Micro-Lending no longer lists Next.js. Angular added to the map's interface layer.
- Layer labels now sit in their own left gutter, so no node can cover them at any width.
- Toolbox panel stacks under the map below 1024px; project hubs compact on ≤380px phones.
- Hero headline scales down on phones (17vw) — `INTELLIGENT` was running ~10px past the screen edge on every phone width.

## CV download
- `public/Alvin_Tamale_CV.pdf` (copied from the Sep 2026 CV) is linked under the Contact links: "In case you still want to look at my CV: Download CV (PDF) ↓".
- Hero CTA reads "Don’t just read my CV." above "Explore what I can build ↓"; the Contact CV line is its payoff.
- To update: replace the PDF in `public/` and keep the filename.

## SEO + OpenGraph
- Site facts (name, description, links, CV path) live in `src/data/site.ts`.
- **Before/at deploy, set `NEXT_PUBLIC_SITE_URL`** to the real domain (e.g. `https://alvintamale.dev`). Without it, Vercel's production URL is used; locally it falls back to localhost.
- Root metadata: title template (`Page — Alvin Tamale`), description, keywords, canonical, OpenGraph, Twitter large card, theme colour.
- Share images generated with `next/og` in the site's dark violet/blue style: `/opengraph-image` for the home page and one per case study (`src/app/og-card.tsx` is the shared layout).
- Each case study has its own title, description, canonical and `article` OpenGraph type.
- `robots.txt`, `sitemap.xml` (home + case studies), and Person JSON-LD on the home page linking GitHub + LinkedIn.

## Evolution — stage drawings
- Each of the five stages has a line drawing (`src/components/EvolutionGlyphs.tsx`): chip → app window → locked services → branching workflow → network converging on a decision.
- Scroll: each drawing traces itself once when its stage comes into view (IntersectionObserver; without JS they're simply shown).
- Hover (mouse) or tap (touch): a flame ring sweeps clockwise around the number from the top behind a bright head (1.1s; unwinds in 0.5s on leave), then keeps burning: blue-violet-white gradient, noise-displaced edge (SVG feTurbulence, only mounted while active) and an irregular glow flicker while the digits tick, other stages dim to 45%, heading shifts 6px, one slow pulse of current (2s) runs along the drawing.
- Scroll visibility and hover state both live in React state; adding classes by hand got wiped whenever React re-rendered className.
- Stage 05's decision point keeps a slow glow — the only loop, marking "now".
- Hover is driven by pointer events, not CSS `:hover` media queries: this touch-screen laptop reports `(hover: none)` even with a mouse.
- Reduced motion: drawings shown complete, no pulse, no digit ticking.

## Less black (feedback: "the whole site is too black")
- Base moved from near-black `#050507` to deep ink `#0b0a14`; `--surface` `#12111d`, `--elevated` `#191826`, new `--band` `#100f1c`. Hero, vignette, canvas glow, theme-color and OG card updated to match.
- Section rhythm: Toolbox, Philosophy and Direction sit on a full-bleed lifted band (spread box-shadow + clip-path, so `.section` keeps its max width). `--section-bg` lets the number circles match whichever band they're on.
- Each section has one faint violet/blue radial light (`.section::before`), placed differently per section.
- Grain overlay raised from 3.5% to 5%.
- Not done (optional, if still too dark): turn Philosophy into a light section (off-white `#f2f1f7`, ink text).

## Futuristic backdrop + motion (feedback: "needs more texture and a futuristic feel")
- `src/components/Backdrop.tsx` (mounted in `layout.tsx`) is ONE fixed canvas behind every section: drifting violet/blue light, a dot matrix that pulses, two layers of rising particles, faint orbit rings plus two slowly turning dashed rings each with a satellite dot, scanlines, a beam sweeping down the screen every ~14s, and a vignette.
- Pointer parallax: each layer leans toward the cursor by its own depth.
- Why a canvas: the first version was ~8 full-screen CSS layers; re-blending them every frame took ~3 of this laptop's 4 cores in Edge's GPU process and froze tabs. Now static parts (dot matrix, orbit lines, scanlines, vignette, particle sprite) are pre-rendered per resize; frames are capped at 30fps and paused while the tab is hidden. Reduced motion draws one still frame.
- Text scrim: copy and headings in sections get a soft radial ink gradient behind them so particles dim under text. Blurred text-shadow / box-shadow versions were too expensive.
- Bands (Toolbox, Philosophy, Direction) are now translucent (`--band-glass`) so the texture shows through, with glowing hairlines top/bottom and HUD crosshairs at the content corners.
- Hairlines span `calc(50% - 50vw)`, not `100vmax`: the wider version made the page 2500px wide. `html` also has `overflow-x: clip`.

## Contact circle + CV line
- `ContactOrbit.tsx`: the circle is hidden until a sentinel at the end of Contact is fully in view (= reached the bottom), then pops in with an overshoot, a ripple and a brief glow; a satellite then orbits it. Without JS / with reduced motion it's simply shown.
- CV line stays at the bottom (after Email/GitHub/LinkedIn); the download link now sits on its own line under "In case you still want to look at my CV:".

## Open
- Photo: suggested placement is inside the Contact circle (duotone violet/blue, warms on hover). Waiting for a head-and-shoulders photo, ideally square and at least 800px.
- Re-check the canvas backdrop and text scrim in a fresh browser; this session's Edge was stuck from earlier frozen tabs.

## Independent section modules (feedback: "shadow behind the text looks misplaced", "more futuristic, each section independent")
- Removed the text scrim (radial ink gradient on every p/h2/h3). It was centred on each full-width text box, not the words, so it showed as an offset dark patch.
- Removed the full-bleed alternating bands, hairlines and HUD-marks variables.
- Every section (01 Premise to 07 Contact) is now its own module: a framed glass panel (`rgba(15,13,30,.88)`) with ~72px of backdrop between panels, cut top-right and bottom-left corners (clip-path + diagonal hairlines), bracket marks on the square corners, an accent hairline along the top, and its own faint light.
- `SectionLabel` is now the module's HUD strip: `MOD.0X`, name, dashed rule, pulsing status light with a short status (e.g. "3 SYSTEMS", "OPEN TO WORK").
- Per-module accent via `--accent` (r,g,b): violet by default, blue for Toolbox and Evolution, lavender for Philosophy and Contact.
- The Direction shell lost its own border (the module frame replaces it). Phones: 10px outer gutter, 20px padding, smaller corner cuts, dashed rule hidden.
- The hero stays full-bleed, like a boot screen in front of the modules.

## Modules slide in on scroll
- `SectionReveal.tsx` (mounted in `page.tsx`) watches every module. The first time one is ~12% in view, it moves into place: from the left or the right alternately, rising slightly as it fades in (1s).
- Then its HUD dashed rule draws left to right, its content rises in (0.3s later), and its status light blinks on ("boot") before it settles into its pulse.
- Only transform/opacity animate (this laptop's GPU is weak). State lives in `data-reveal` / `data-side` attributes, not className, so React re-renders can't wipe it.
- Modules already on screen at load (e.g. arriving via `#contact`) are shown immediately, so nothing flickers. With no JS or with reduced motion, everything is simply shown (the hiding CSS only applies once `html.reveal-ready` is set).

## Hero staircase + slower reveal; words pour into sections
- Hero title layout: I BUILD on the left, INTELLIGENT centred, SYSTEMS. right-aligned (`align-self` per word; `.hero-title` stretches).
- Hero reveal is about twice as slow, for emphasis (~5s instead of ~2.5s). In `Hero.tsx`, `LINE_DELAY = [0.35, 1.25, 2.9]`s: letters take 1.4s each, 90ms apart; INTELLIGENT's clip reveal takes 2.2s. Canvas `BOOT` timings are doubled; SYSTEM ONLINE appears at 4.2s; the supporting line and CTA come in at 3.7s / 4s.
- CSS delays keyed to that timeline were moved to match: the INTELLIGENT currents start at 4.2s / 4.8s, the scanline at 4.6s, and the float loops at 3.5 / 3.8 / 4.6s. If you retime the hero, change both places.
- `Pour.tsx`: wraps a headline/lead and splits its text into words (keeps `<em>`, `<br>`), React-safe (no DOM surgery, so client re-renders can't break it). Each word drops in stretched like a drip, squashes on landing and settles (`pourWord`, 1.15s). Headlines: start 0.35s, 70ms per word. Lead paragraphs: start 0.95s, 18ms per word.
- Pour runs when the module's `data-reveal` flips to `in` (SectionReveal). Modules already on screen at load, reduced motion and no-JS show the words in place.
- Module content now fades (opacity only) rather than rising, so it doesn't fight the pouring words.

## Load speed (2026-10-22, "optimize the site so it can load faster")
- Removed framer-motion (only Hero used it) and the unused lucide-react. Homepage JS: ~233 KB → ~190 KB gzipped.
- Hero reveal is now plain CSS (`heroLetterIn` / `heroWordIn` / `heroFadeIn` in globals.css; per-element delay via `--d` set in Hero.tsx). Before, the headline stayed invisible until framer-motion's JS had loaded and hydrated; now it animates from first paint. Same timings/easing as before. Letter hover lift is CSS `:hover` (fill-mode `backwards` releases the transform after the entrance so hover can take over).
- Hero canvas: capped at 30fps (like Backdrop) and paused when scrolled out of view or the tab is hidden.
- Reduced motion: hero reveal animations are switched off (shown in place).
- INTELLIGENT in the hero is now 30% larger than I BUILD / SYSTEMS. (`font-size: min(1.3em, 17vw)` on `.hero-word--intelligent`); the 17vw cap keeps phones at their previous size so it does not overflow.

## Hero: INTELLIGENT assembles like a Transformer
- Replaces the old clip-path wipe (`heroWordIn`, removed). `Hero.tsx` cuts the word into 22 plates (11 slanted columns × 2 rows, seeded random so server and client match). Each plate is a copy of the outline SVG clipped with `clip-path: polygon(...)`.
- `heroPlateIn` (1.25s, staggered left to right from 1.25s): fly in tilted from its own direction (`--x/--y/--r/--ry`, in em so it scales), slow near the slot, swing flat with a small overshoot, lock. `heroPlateLock` flashes the plate's outline at the lock.
- At 3.45s the whole word (`.hero-word__final`, with the circuit current) fades in under the plates and the plates fade out/hide. The current still starts at 4.2s. If you retime, keep 3.45s after the last plate (~3.4s).
- Transform/opacity only. Reduced motion: plates hidden, word shown in place.
- Slowed down (feedback: "slow down the speed of transformation"): each plate now takes 2.2s (was 1.25s), stagger 0.12s per column / 0.15s per row (was 0.07 / 0.1), lock flash at +1.9s. Plates start 1.31–2.64s, last one locks ~4.84s; handover moved to 4.95s (plates out 5s). The circuit current moved to 5.4s / 6s (was 4.2s / 4.8s) so it starts after the word is whole.

## 3D cinematic backdrop + load speed (2026-10-23, "takes very long to load especially on refresh"; "more particles, 3D shapes, more cinematic")
- Slow refresh was mostly the dev server (`npm run dev`): measured on refresh, dev = first paint ~0.95s, load ~6.2s, ~800 KB JS (unminified React + devtools, recompiles). Production (`npm run build` then `npx next start`) = first paint ~0.3s, load ~2s, ~150 KB JS. Judge speed on the production build.
- `Backdrop.tsx` now starts only after `load` + `requestIdleCallback` (900ms timeout), so it doesn't compete with the hero opening; the canvas fades in (`.backdrop.is-on`, 1.8s).
- Grain overlay (`body::before`): feTurbulence 4→2 octaves and tiled at 180px instead of rasterised full-screen.
- Hero canvas DPR capped at 1.5 (was 2). Hero background is now translucent `rgba(11,10,20,.42)` so the 3D field shows behind the hero.
- New backdrop layers (still one canvas, 30fps, paused when hidden):
  - 3D star stream (~1 star per 6500px²): flies toward the camera out of a vanishing point that drifts slowly and swings against the pointer. Opens with a warp (stars rushing out, settling over ~2s); a surge every 26s with light-speed streaks and a shockwave ellipse from the vanishing point.
  - Wireframe solids (icosahedron, octahedron, cube, tetrahedron, dodecahedron, lat/long globe; 6 on desktop, 3 on phones): rotate on 3 axes, drift in from deep space (z 7 → 1.3) off the centre line, back edges dim / front edges bright, glowing vertices.
  - Rising dust doubled (1 per 8000px²).
  - Comets cross from the left/right edges every 3–8s with gradient tails.
- Reduced motion: one still frame.

## Navigation, intro skip, motion switch, case-study links (2026-10-24, "build 1, 2 and the case-study links")
- `SiteNav.tsx` (home page only): fixed HUD bar. AT mark, module links `01 PREMISE … 07 CONTACT`, MOTION ON/OFF switch, CV ↓ download, CONTACT button.
  - Active module (violet index + underline) = whichever module crosses a thin band just above mid-screen. The URL hash follows it (`replaceState`), only after the visitor has scrolled, so an arrival `#hash` isn't dropped. Back at the hero the hash is cleared.
  - 1px violet→blue scroll progress line along the bottom of the bar, written straight to the DOM per frame (no re-render).
  - Slides away when scrolling down past 160px and comes back on any scroll up; stays put while the menu is open.
  - ≤1280px: links collapse into a MENU dropdown (Escape or picking a link closes it). ≤640px: name and CONTACT button hidden (Contact is in the menu).
  - No backdrop blur (GPU), near-solid ink bar. Sections have `scroll-margin-top: 72px`; the hero has `padding-top: 64px` and SYSTEM ONLINE moved down to 86px so nothing sits under the bar.
  - The Premise module now has `id="premise"`.
- Motion switch: `src/lib/motion.ts` has `motionOff()` (OS reduced-motion OR `html[data-motion="off"]`) and `setMotion()` (saved in localStorage, fires `motionchange`). Backdrop freezes/resumes on the event; the hero canvas reads it each frame; SectionReveal, ContactOrbit and the Evolution digit tick check it. CSS: an `html[data-motion="off"]` block at the end of globals.css mirrors the reduced-motion block. When the OS asks for reduced motion the switch shows OFF and is disabled.
- Intro once per visit + skip:
  - `bootScript` (inlined in `<head>` by layout.tsx, runs before paint) applies the saved motion choice and sets `html[data-intro]`: `skip` if the intro already played this visit (sessionStorage `intro-seen`) or motion is off, otherwise `play`.
  - `[data-intro="skip"]` turns the hero reveal off (shown complete, plates hidden, float/current loops start at once); the hero canvas jumps past its boot sequence (`BOOT_DONE`).
  - While playing: any key, click, wheel, touch or scroll — or the SKIP INTRO → button (bottom-right, fades out ~5s) — skips it. Finishing naturally (6.2s) sets `data-intro="done"` (nothing restarts). Either way `intro-seen` is stored.
  - Coming back from a case study (client navigation) the Hero's layout effect sets `skip` before paint, so the opening doesn't replay.
  - If you retime the hero, also check `INTRO_MS` / `BOOT_DONE` in Hero.tsx and `heroSkipLife` in globals.css.
- Case studies: "← Back to systems" now goes to `/#work` (lands on the Systems module, intro skipped). The bottom has PREVIOUS / NEXT SYSTEM cards (wrap around, so every case has both) above "View all systems ↗"; they stack on phones.
- Reduced-motion block now also forces `animation-iteration-count: 1` (infinite loops at .01ms were flickering instead of stopping).
- Checked on the production build (port 3107): nav links/hash/progress/hide-show, motion switch + localStorage, menu + Escape, key-to-skip, back link landing, prev/next hrefs. Not checked: phone width visually (automation window wouldn't resize).

## Floating nav, intro on reload, per-letter float, new CV (2026-11-08)
- Nav (`SiteNav.tsx`): no longer hides on scroll down. Scrolling down lifts it into a floating rounded panel (`.site-nav[data-float]`: 12px from the top, inset 16px, border + glow); scrolling up or reaching the top (≤24px) docks it back as the full-width bar. The progress line and the ≤1280px menu dropdown follow the panel.
- Intro played only once per tab (sessionStorage `intro-seen`), so a reload skipped the INTELLIGENT assembly. Now every full load/reload plays it; `bootScript` no longer reads sessionStorage. A module-level `introSeen` flag in Hero.tsx still skips it on client navigation back from a case study. Motion OFF still skips it.
- I BUILD / SYSTEMS. float letter by letter: each letter sits in a `.hero-float` wrapper (own duration 4.2–7.2s, rise, sway, tilt from `letterFloat()` in Hero.tsx) that starts as that letter lands; the inner `.hero-letter` keeps the entrance and hover lift. Word-level `heroFloatBuild` / `heroFloatSystems` removed. INTELLIGENT keeps its whole-word float.
- `public/Alvin_Tamale_CV.pdf` replaced with the Nov 2026 CV from the Desktop (correct LinkedIn handle: alvin-tamale-740652211).
- Checked: `tsc` + `npm run build` pass; on the production build a reload gives `data-intro="play"` with the plates animating and 15 floating letters. Floating nav not verified visually (Chrome automation froze).

## Portrait in the Contact circle (2026-11-08)
- `public/alvin-portrait.webp` (495×760, transparent cut-out of the illustrated portrait from Desktop/Alvin.jpg); path in `site.portrait` (basePath-prefixed).
- `ContactOrbit.tsx` now renders a soft violet/blue halo + the portrait inside the circle. It's tinted violet (grayscale + sepia + hue-rotate) and goes full colour on hover; the neck fades out via a mask. After the circle pops in, the portrait rises in (`portraitIn`, 1.4s, +0.45s). Alt text: "Illustrated portrait of Alvin Tamale".
- Layout: copy, links and CV line sit in `.contact-main`; it and the circle share `.contact-body` (flex). Desktop: the circle (min(440px, 36vw)) is its own right-hand column under the headline. The old absolute circle (600px, top-right) sat under "WORTH BUILDING?" and was cropped by the module edge. ≤1024px: `.contact-body` is a block and the circle is centred under the CV line (360px max).
- The portrait's drop-shadow was removed: the fade-out mask clipped the glow at the image box, which showed as a faint rectangle. The halo gives the glow instead.
- Checked on the production build (1272px wide): pops in at the bottom, rises in violet, full colour on hover, no overlap with the headline, no box edge. The floating nav also checked: it floats on scroll down and docks on scroll up. Not checked: phone width (the automation window won't resize).

## Nav docks only over the hero; CV link out of the bar (2026-11-14)
- `SiteNav.tsx`: the bar is docked full-width only while the hero is behind it. Once the hero's bottom edge passes under the bar (`#top` bottom ≤ 64px) it floats, and stays floating in either scroll direction until you are back in the hero. Replaces the scroll-direction rule.
- Removed the `CV ↓` download from the bar (and its `.site-nav__cv` styles). The CV stays in Contact and the hero line.

## Availability signal (2026-12-03)
- Contract ended 30 Nov 2026, so the site now says you're free for new work. Text lives in `site.availability` / `site.availabilityShort` (`src/data/site.ts`); update or remove both once you take a new role.
- Hero: green pill above the kicker, "AVAILABLE FOR NEW WORK · DEC 2026", links to `#contact`, fades in with the kicker. Green so it reads as a status, not another violet accent.
- Contact: module status "OPEN TO WORK" → "AVAILABLE NOW"; a green-dot line "Available for new work from December 2026" above the links.
- Checked on the production build at 1272px and in a 360px iframe (one line, no horizontal overflow).
- Also: Next.js 16.4.2 → 16.5.0 (security advisories); npm audit 0 vulnerabilities.

## Open Lab module (2026-12-03)
- The case studies are former-employer IP (contract ended 30 Nov 2026), so proof now comes from two public, open-source builds with fictional data:
  - Lab.01 Explainable Credit Decisions: https://alvihn.github.io/credit-decision-lab/ (repo `Alvihn/credit-decision-lab`, local `D:/2026/credit-decision-lab`)
  - Lab.02 Evidence Finder: https://alvihn.github.io/evidence-finder/ (repo `Alvihn/evidence-finder`, local `D:/2026/evidence-finder`)
- New module `MOD.03 OPEN LAB` (`src/components/Lab.tsx`, data in `src/data/labs.ts`) sits right after Selected Systems: "Don’t take my word for it. Try it." Two cards, each with a green LIVE light, what it shows, a flow strip, stack, and Source ↗ / Open demo ↗ links (new tab).
- Modules after it shifted by one: Toolbox 04, Philosophy 05, Evolution 06, Direction 07, Contact 08. Nav has 8 links and still fits one row above 1280px (checked at 1290 and 1440).
- Accent lavender; cards stack below 1024px. Checked on the dev server at 640px and 1440px.
- To add a lab: append to `labs` in `src/data/labs.ts`; the status ("N LIVE DEMOS") updates itself.
