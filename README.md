# Atelier Solis — Interior Architecture & Spatial Design

A multi-page luxury interior architecture website built with **Vite**, **Three.js**, **GSAP**, and vanilla **ES Modules**. The site pairs a real-time 360° interactive 3D living salon with editorial typography, a curved spatial gallery inspired by M.Fisher's Quarry House, and a filterable masonry portfolio archive.

---

## Tech Stack

- **Build Tool**: [Vite](https://vite.dev/) (`^6.2.0`) configured as a multi-page application
- **3D & Procedural Materials**: [Three.js](https://threejs.org/) (`^0.172.0`) with offscreen HTML5 Canvas PBR texture generation
- **Animation & Scroll Choreography**: [GSAP](https://gsap.com/) (`^3.12.7`) + `ScrollTrigger`
- **Audio**: Native Web Audio API (`AmbientAudio`) for zero-dependency synthesized harmonic soundscape
- **Typography**: Google Fonts (`Cormorant Garamond`, `Plus Jakarta Sans`, `Space Mono`)
- **Styling**: Custom CSS design system (`src/styles/main.css`) using CSS custom properties

---

## Project Structure

```text
interior-site/
├── index.html                  # Home page (preloader, 360° 3D salon hero, selected works, pillars, testimonials)
├── about.html                  # Studio profile, origin story, material philosophy, 4-phase process, leadership
├── gallery.html                # Curved arc spatial gallery + full-screen viewer + filterable masonry archive
├── contact.html                # Validated architectural commission inquiry form & studio details
├── package.json                # Scripts & dependencies (gsap, three, vite)
├── vite.config.js              # Multi-page Rollup entry points (main, about, gallery, contact)
├── public/
│   └── images/                 # Architectural photography assets
└── src/
    ├── components/
    │   ├── arcGallery.js       # Curved circular-arc carousel & full-screen clip-expand parallax viewer
    │   ├── layout.js           # Shared header, mobile nav drawer, footer, and GSAP curtain page transitions
    │   └── projectModal.js     # Architectural monograph / project dossier modal
    ├── data/
    │   └── projects.js         # Agency metadata, projects, pillars, testimonials, 3D zones, arc plates
    ├── pages/
    │   ├── home.js             # Home page orchestration (preloader, 3D hero binding, works filter, testimonials)
    │   ├── about.js            # About page initialization
    │   ├── gallery.js          # Arc gallery + masonry portfolio filter logic
    │   └── contact.js          # Client-side form validation & mailto/endpoint submission flow
    ├── styles/
    │   └── main.css            # Complete editorial design system & responsive breakpoints
    ├── three/
    │   ├── AmbientAudio.js     # Web Audio API harmonic drone & LFO ambient sound toggle
    │   ├── HeroExperience.js   # Three.js 360° living salon scene, camera choreography & pointer orbit
    │   └── ProceduralTextures.js # Procedural Canvas PBR maps (travertine, plaster, bouclé, rug, tiles, sky)
    └── utils/
        └── animations.js       # GSAP ScrollTrigger reveal, curtain-clip, parallax, and stagger helpers
```

---

## Design & Engineering Process

### 1. Design System & Multi-Page Architecture
- Defined an architectural warm-mineral palette in `src/styles/main.css` (`--bg-ivory`, `--bg-offwhite`, `--bg-beige`, `--bg-sand`, `--accent-taupe`, `--charcoal`).
- Configured `vite.config.js` with four HTML entry points (`index.html`, `about.html`, `gallery.html`, `contact.html`) so each route loads only the scripts it needs.
- Built `mountSiteChrome()` in `src/components/layout.js` to inject a single consistent header, fullscreen GSAP-animated mobile navigation drawer, footer, and a page-transition curtain (`solis_transitioning` via `sessionStorage`) across every page.

### 2. Immersive 3D Living Salon (`index.html`)
- **Preloader & Entry**: `src/pages/home.js` presents a studio calibration preloader allowing visitors to enter with or without ambient sound.
- **360° Room Experience (`src/three/HeroExperience.js`)**: Renders a sunlit living salon featuring panoramic steel-mullion windows, sheer drapes, a circular woven rug, curved bouclé seating, a travertine drum table, an arched bronze luminaire, and a spiral plaster staircase rising into a ceiling oculus.
- **Procedural Textures (`src/three/ProceduralTextures.js`)**: Generates travertine veining, limewash plaster, floor tiles, bouclé fabric, woven rug, relief artwork, and backdrop sky textures on offscreen `<canvas>` elements—avoiding heavy external 3D texture downloads.
- **Interactive Zones & Audio (`src/three/AmbientAudio.js`)**: Dragging orbits 360° with inertia, focal pills (`Overview`, `01 Lounge`, `02 Staircase`, `03 Lamp`) animate the camera and open an inspection drawer, and the header toggle synthesizes an ambient harmonic drone via Web Audio oscillators and low-pass filters.

### 3. Editorial Scroll & Reveal Choreography (`src/utils/animations.js`)
- `initEditorialAnimations()` powers `[data-reveal]` text entrances, `.reveal-frame` / `.reveal-curtain` image wipes, `[data-parallax]` scroll-scrubbed depth, and `[data-stagger-group]` sequential rows, while respecting `prefers-reduced-motion: reduce`.

### 4. Curved Arc Gallery & Full-Screen Clip-Expand Viewer (`gallery.html`)
- Implemented in `src/components/arcGallery.js` using `GALLERY_ARC_ITEMS` from `src/data/projects.js`:
  - **Circular Arc Geometry**: Positions 10 vertical rounded plates (`454:570` aspect ratio) along a virtual circle (`radius = 15 * cardStep / 2π`) via `gsap.ticker`, wrapping cards seamlessly around the loop and dynamically reserving vertical clearance above the centered title block.
  - **Interactions**: Supports pointer drag/swipe, horizontal trackpad scrolling (`deltaX` / `Shift + Wheel`), keyboard `ArrowLeft`/`ArrowRight`, hover parting on neighboring cards, live `00%–99%` italic progress, and crossfading space titles.
  - **Clip-Expand Viewer**: Clicking any card captures its live viewport bounds and rotation angle (`--lx`, `--ly`, `--ang`, `--width`, `--height`) and animates `--p: 0 → 1` to morph the tilted card smoothly into a `100vw × 100vh` parallax viewer with cursor-tracked pan, horizontal wipe slide transitions, `prev` / `close` / `next` cursor zones, and a `Project Dossier ↗` handoff to `projectModal.js`.

### 5. Subpage Banners, Compact Masonry Archive & Contact Flow
- **Subpage Banners**: `about.html`, `gallery.html`, and `contact.html` open with a sticky solid header followed by a `min-height: 250px` `.subpage-banner` featuring a full-bleed architectural background image, `<h1>` page title, and one-line overview.
- **Compact Masonry Portfolio Archive**: `src/pages/gallery.js` filters `PROJECTS` across *All Works (06)*, *Residential*, *Penthouse*, *Architecture*, and *Hospitality*, rendering `.masonry-card` items inside a responsive CSS multi-column `.gallery-masonry` layout (`3` columns on desktop, `2` on tablet, `1` on mobile, auto-adjusted for 1–2 filtered results). Clicking any card opens `src/components/projectModal.js`.
- **Contact Inquiry Form (`src/pages/contact.js`)**: Validates name, email, phone, project scope, and message length client-side, then prepares a formatted `mailto:` brief (or submits via `fetch` if `FORM_ENDPOINT` is configured).

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)

### Install & Run Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

> **Windows PowerShell Note:** If `npm` is blocked by the PowerShell execution policy (`npm.ps1 cannot be loaded`), run commands with `npm.cmd` instead:
> ```powershell
> npm.cmd install
> npm.cmd run dev
> ```

### Build & Preview Production Bundle

```bash
# Build static output into dist/
npm.cmd run build

# Preview the production build locally
npm.cmd run preview
```

Then open the printed local URL in your browser (for example `http://localhost:5173/` or `http://localhost:4173/gallery.html`).
