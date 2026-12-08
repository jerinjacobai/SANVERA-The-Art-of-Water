# Sanvera flagship implementation report

8 December 2026 · Local production build

[Client preview](Sanvera-Client-Preview.pdf) · [Desktop review](audit/desktop.jpg) · [Mobile review](audit/mobile.jpg)

## Brand and arrival

The header, full-screen menu and footer use the complete white three-wave Sanvera mark. The paths come directly from `public/images/sanvera-logo-full.svg`. The white export changes the colour and surrounding canvas only. The original files remain intact.

The first screen uses separate desktop and portrait architectural concepts based on catalogue bath 15016. Scroll advances the view and reveals the bath, followed by an interactive mixer. The nine chapters include a source drawing for 66101, finish comparison, lighting previews, gallery selection and project concepts. Sound starts off. Visitors can enter the product index directly.

The supplied Lightweight, JSeven / BRQ and ActiveHop references informed the pinned arrival, guided and independent navigation, and product-led chapters. The previous default combined a Golden Spa backdrop with a dense control overlay and a smaller catalogue. Its enquiry confirmation used a timer. The new experience separates browsing, exhibition and specification tasks.

## Routes

| Route | Experience |
| --- | --- |
| `/` | Flagship journey |
| `/showroom` | Ten connected exhibition bays, guided steps, bounded free exploration, focus panels and image fallback |
| `/water-lab` | Four photographic flow studies and optional rotating illustrative forms |
| `/studio` | Four interior palettes, five surface controls, four lighting states, five views, eight fixture selections and local export |
| `/materials` | Named finish photographs, adjustable simulated light and split comparison |
| `/collections` and `/collections?view=list` | Editorial discovery and searchable index |
| `/products/:id` | Images, zoom, fullscreen, comparison, related records and linked source drawings where available |
| `/projects` and `/about` | Seven illustrative applications and brand story |
| `/shortlist` and `/contact` | Local quantities, finishes, notes, text export and editable email drafts |
| `/experiences` | Golden Spa, monograph, Motion, Hydro Lab and two historical HTML demos |

The historical query links `?exp=1`, `?exp=2` and `?exp=3` remain available. Historical demonstrations contain illustrative specifications and may depend on external resources. Use the flagship catalogue for enquiries.

## Sources and coverage

The shared Dropbox folder and local SANVERA CATALOGUE contain 971 files across 40 top-level folders. All remote file paths and sizes matched after trimming leading spaces in four names. This comparison did not hash the remote files. The source folder contains 311 JPEGs, 267 PNGs, six TIFFs and 387 PDFs. No official CAD or GLB files were found.

The flagship index contains **396 records**, **440 product images** and **375 records with drawings**. The linked drawings comprise **372 PDFs and 15 images**. All linked files opened during validation. File readability does not establish engineering accuracy. Fifteen unmatched PDFs remain in the original archive. Some source images are contextual renderings, alternate views, components or ambiguous references. The model index does not count each file as a separate saleable item.

Names are descriptive where the source only supplied a number. Folder ranges provide catalogue references. Matching uses filenames and folder context. The original drawings remain authoritative. Confirm model associations, titles, compatibility and current availability with Sanvera before specification. Only 5097 and 2245-1 have multiple explicitly named finish images in the index. A chrome photograph is labelled for 66705A.

The architectural arrival, portrait and Studio environment are generated concepts. Product photographs, renderings and drawings come from the supplied catalogue. Project scenes show inspiration and suggested pieces. No installation credits are claimed.

[Source inventory](audit/inventory.json) · [Asset validation](audit/catalogue-check.json) · [Catalogue builder](tools/catalogue.py)

## Architecture and limits

React, TypeScript and Vite serve route-specific modules in `src/flagship`. Native links support history and deep links with an SPA rewrite. Three.js loads on demand for the exhibition. The gallery uses constrained camera travel, photographic displays, textured geometry and lighting. Rendering stops when settled or offscreen. The image tour keeps the controls available after WebGL failure. The optional Water Lab models reuse React Three Fiber and Drei.

The entrance uses image-based camera motion. The gallery follows a bounded path with ten featured pieces. The full catalogue is accessible separately. Water, lighting and reflections are visual approximations. The Studio changes masked surfaces and lighting in one room, with separate exact product previews. Camera presets reframe that room. There is no installation solver, measured hydraulic simulation, verified internal cutaway or official rotatable product library.

## Verification and performance

`npm run build` passed. Chrome exercised desktop, touch-emulated portrait and landscape, the journey, menu, showroom navigation and focus, water toggles, Studio persistence, finish and lighting controls, comparison, search, shortlist changes, export, draft creation, refresh and history. Additional checks covered keyboard skip, reduced motion, throttling, missing images, context loss, unavailable WebGL, rapid navigation and legacy React mounts. No enquiry was sent.

The automated axe scan reported zero violations under the selected WCAG A and AA rules on 13 initial route states. This does not establish full accessibility conformance. Real-device, screen-reader and cross-browser review remain outstanding.

| Chrome local preview, cache disabled | Observed LCP | Resource transfer |
| --- | ---: | ---: |
| Homepage | 232 ms | 817 KB |
| Product index | 116 ms | 256 KB |
| Product 66101 | 160 ms | 168 KB |
| Design Studio | 160 ms | 549 KB |
| Showroom | 140 ms | 3.71 MB |

The throttled homepage sample at 150 ms latency and 1.6 Mbps recorded 1.51 s LCP and zero layout shift. These are individual local observations. Canvas readiness, sustained GPU frame rate, field Core Web Vitals and production network performance require separate measurement.

[Browser results](audit/browser.json) · [Accessibility, fallback and timing results](audit/checks.json) · [Original desktop](audit/before-settled.jpg) · [Original mobile](audit/before390.jpg)

## Before public release

- Verify the enquiry recipient. The default comes from the previous site and can be overridden with `VITE_ENQUIRY_EMAIL`. The visitor sends the prepared message in their mail app. Direct website delivery requires a configured backend, delivery monitoring, privacy terms and abuse protection.
- Obtain approved model data, finish matrices, installation pairings, CAD assets and project permissions. Review drawings and archive content for public distribution.
- Test physical phones, Safari, Firefox and assistive technology. Profile the showroom on representative GPUs. Configure hosting rewrites, asset caching and production monitoring.
- Build with `npm run build` and preview with `npm run preview`. Browser scripts require Playwright and Chrome, with axe-core for `tools/checks.cjs`. Asset checks require Pillow and pypdfium2. The original tracked history is recoverable from commit `295e26e` and the verified local `pre-rebirth.bundle`. Keep the ignored raw catalogue separately.

---

# Historical walkthrough — The Sanvera Flagship Showroom & Category 3D Models

The following notes describe an earlier implementation.

The **Sanvera Showroom** has been completely reimagined as the primary flagship destination of the brand platform. The previous issue where every product defaulted to a generic faucet pipe has been eliminated by creating dedicated, high-fidelity 3D procedural models for each product category, and populating the 68-meter architectural pavilion with 7 interactive 3D product exhibition stations.

---

## 1. Flagship Transformation & Default Experience

- **Primary Destination**: Visitors landing on `http://localhost:5173/` or [`https://sanvera.vercel.app`](https://sanvera.vercel.app) now land directly inside **The Sanvera Showroom** (`Experience 02`).
- **Smooth Navigation**: Experiences 01 (The Art of Water) and 03 (Motion) remain accessible via the luxury switcher dock, URL query parameters, and keyboard shortcuts (`1`, `2`, `3`).

---

## 2. Dedicated 3D Category Models (No More Single Pipe Model)

In [`src/components/three/ProductModel.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/three/ProductModel.tsx), a category-aware dispatcher now routes each product to its dedicated 3D component:

| Product Category | Component | 3D Interactive Features |
| :--- | :--- | :--- |
| **Bathtubs** | [`BathtubModel.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/three/BathtubModel.tsx) | Sculptural double-ended oval soaking tub in honed mineral composite stone, water level, pop-up floor drain, and floor-mounted curved brass spout with handheld stick shower and active water stream. |
| **Showers** | [`ShowerModel.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/three/ShowerModel.tsx) | Concealed 5061 wall system with recessed dual-dial thermostatic plate (diamond-knurled knobs), 300mm ultra-slim overhead rain shower canopy, and multi-drop falling rainfall water curtain. |
| **Basins & Sinks** | [`BasinModel.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/three/BasinModel.tsx) | Honed ceramic vessel countertop basin with water pool, monolithic stone vanity column, and tall architectural basin mixer in matching alloy finish. |
| **Sanitaryware & Toilets** | [`ToiletModel.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/three/ToiletModel.tsx) | Cantilevered wall-hung rimless architectural toilet with slim soft-close ergonomic seat and rear concealed wall module with dual-flush brass plate. |
| **Smart Mirrors** | [`MirrorModel.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/three/MirrorModel.tsx) | Floating ambient LED backlit smart mirror with warm radial glow halo, touch sensor indicator, and polished brass perimeter trim. |
| **Accessories & Hardware** | [`AccessoryModel.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/three/AccessoryModel.tsx) | Series 73 architectural brass towel bar, Series 87 minimalist robe hook duo, and stone mounting plate. |
| **Drainage Systems** | [`DrainageModel.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/three/DrainageModel.tsx) | Precision linear tile-in floor drain with brushed grate insert and perimeter drainage slot. |
| **Faucets & Series Mixers** | [`ProceduralFaucet.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/three/ProceduralFaucet.tsx) | Flagship 664 series precision mixer with joystick control, diamond-knurling band, and Swiss laminar flow stream. |

---

## 3. The 7 Exhibition Stations in the 3D Showroom Pavilion

The 68-meter architectural pavilion in [`ShowroomCanvas.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/experiences/ShowroomCanvas.tsx) now features 7 interactive stations:

1. **Station 00 — Approach & Forecourt (`z = 18`, `x = -4.5`)**:
   - Monolithic basalt plinth in front of the reflecting pool showcasing the `Public Area Touchless Sensor Faucet` (`#34`).
   - Clickable 3D Hotspot: `34 · Public Sensor Faucet`.
2. **Station 01 — Central Signature Faucet Altar (`z = 4`, `x = 0`)**:
   - Central cylindrical plinth featuring the flagship `664 Series Signature Precision Mixer` (`#04`) with active laminar water flow.
   - Clickable 3D Hotspot: `04 · 664 Signature Mixer`.
3. **Station 02 — Basins & Pedestals Gallery (`z = -8`, `x = -5.0`)**:
   - Architectural vanity featuring the `Monolithic Pedestal Sink` (`#20`) and `Ceramic Countertop Basin` (`#19`).
   - Clickable 3D Hotspot: `20 · Monolithic Pedestal Sink`.
4. **Station 03 — Concealed Shower Wellness Suite (`z = -18`, `x = 5.0`)**:
   - Private stone alcove with the `Concealed Shower System 5061` (`#12`), overhead 300mm rain disk, and falling rainfall.
   - Clickable 3D Hotspot: `12 · Shower System 5061`.
5. **Station 04 — Ceramic & Sanitary Wing (`z = -28`, `x = -5.0`)**:
   - Cantilevered wall module showcasing the `Wall-Hung Rimless Architectural Toilet` (`#22`) with dual flush plate.
   - Clickable 3D Hotspot: `22 · Wall-Hung Rimless Toilet`.
6. **Station 05 — Optics & Hardware Suite (`z = -28`, `x = 5.0`)**:
   - Floating `Ambient LED Backlit Smart Mirror` (`#23`) with radiant light halo and brass towel hardware.
   - Clickable 3D Hotspot: `23 · Ambient Smart Mirror`.
7. **Station 06 — Freestanding Bath Sanctuary (`z = -38`, `x = 0`)**:
   - The grand climax at the northern panoramic glass curtain wall: `Freestanding Oval Bathtub` (`#21`) with floor mixer spout and linear drain.
   - Clickable 3D Hotspot: `21 · Freestanding Oval Bathtub`.

---

## 4. In-Showroom Interactive Product Tray

[`ExperienceSpatialShowroom.tsx`](file:///c:/Users/jacob/OneDrive/Documents/Sanvera/src/components/experiences/ExperienceSpatialShowroom.tsx) now includes a floating **Fittings Exhibited in this Wing** drawer:
- Displays thumbnails of the authentic products present in the active zone.
- Clicking any card or clicking any 3D pin in the scene immediately launches the `ProductViewerModal` preloaded with that product's dedicated 3D model.
- Switching to the **Studio Archive** tab in the modal shows the high-resolution authentic photograph directly from the `SANVERA CATALOGUE`.

---

## 5. Live Status & Verification

- **GitHub Repository**: [`https://github.com/jerinjacobai/SANVERA-The-Art-of-Water.git`](https://github.com/jerinjacobai/SANVERA-The-Art-of-Water.git)
- **Latest Commit**: [`441fa88`](https://github.com/jerinjacobai/SANVERA-The-Art-of-Water/commit/441fa88) (`feat(showroom): elevate Showroom to flagship experience with 7 interactive 3D product stations, category-specific 3D procedural models, and zone product tray`)
- **TypeScript & Vite Build**: Passed with **0 errors** in 25.61s.
- **Local Dev Server**: Live at [http://localhost:5173/](http://localhost:5173/)
