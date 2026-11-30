# SPEC.md — Example 1: Ironwood Grooming Co.

## 1. Original Brand Identity & Positioning
* **Brand Name:** Ironwood Grooming Co.
* **Tagline:** Precision Hair & Traditional Shave.
* **Positioning:** An independent, appointment-led barbershop focused on tailored scissor-and-clipper cuts, hot-towel straight-razor shaves, and unhurried grooming without chain-salon rush or sterile spa pretension.
* **Voice & Tone:** Grounded, direct, craft-obsessed, and welcoming. Zero filler, zero gimmicks.
* **Demo disclosure:** This is a fictional business and a One Studio portfolio demonstration, not an operating barbershop. Display a clear, visible disclosure on the site and in the booking interface.

## 2. Target Audience & Commercial Objectives
* **Target Audience:** Working professionals, creatives, and detail-oriented locals seeking consistent cuts, beard sculpting, and dependable scheduling.
* **Commercial Objectives:**
  1. Demonstrate conversion into chair appointments via clear service selection and a simulated booking flow.
  2. Build trust through transparent example pricing, service duration, and authentic-looking shop imagery.
  3. Demonstrate bespoke, non-template web craft for One Studio's client portfolio.

## 3. Typography & Color Palette
* **Fonts (Google Fonts):**
  * **Display:** `Fraunces` (editorial warmth, high character at large sizes)
  * **Body & UI:** `Plus Jakarta Sans` (clean legibility for schedules, prices, and forms)
* **Color Tokens (CSS Custom Properties):**
  * `--bg: #121110` (deep charred walnut)
  * `--surface: #1C1A18` (warm espresso card/section surface)
  * `--surface-elevated: #262320` (interactive controls and modals)
  * `--text: #F4EFE6` (warm bone primary text)
  * `--text-muted: #B6ADA0` (muted stone secondary text)
  * `--accent: #C88A4B` (brushed brass primary accent)
  * `--accent-ink: #121110` (dark ink on accent buttons)
  * `--border: rgba(244, 239, 230, 0.14)` (subtle hairline divider)

## 4. Art Direction & Original Imagery Requirements
* **Visual Style:** Moody, natural-light architectural and editorial photography. Warm wood, steel tools, linen towels, and genuine focus—never staged stock smiles or neon barber-pole clichés.
* **Brand Mark:** Custom geometric monogram (`IW`) paired with a clean wordmark rendered as inline `<svg>` in header and footer.
* **Required Assets (`/examples/example-1/assets/`):**
  1. `hero-chair.webp` — Wide landscape shot of a vintage leather barber chair in warm directional window light with dark wood walls.
  2. `craft-tools.webp` — Close-up editorial still life of steel shears, straight razor, and folded warm linen towel on dark timber.
  3. `cut-detail.webp` — Natural-light editorial portrait/detail of a clean textured men's haircut and beard trim.
  4. `lounge-space.webp` — Wide architectural shot of the waiting bench, espresso/coffee corner, and framed mirror row.

## 5. Website Sections & Actual Copy
* **Pages:** Single-page multi-section site (`index.html`) with smooth anchor navigation and interactive booking drawer/modal (`services.html` and `contact.html` optional or clean section views—keep `index.html` complete, self-contained, and scannable).
* **Navigation:** Logo (`Ironwood Grooming Co.`), links (`Services`, `Craft`, `Shop`, `Hours & Location`), primary CTA (`Book a Chair`).
* **Hero Section:**
  * Eyebrow: `INDEPENDENT BARBERSHOP · EST. 2021`
  * H1: `Sharp cuts. Hot towels. Zero rush.`
  * Body: `Tailored haircuts, razor shaves, and beard work delivered by barbers who pay attention to head shape, growth patterns, and how your hair settles weeks later.`
  * Primary CTA: `Book Appointment` | Secondary CTA: `View Services`
* **Services & Pricing Section (`#services`):**
  * Heading: `Chair Services`
  * Items:
    * `Signature Haircut` — `45 min` — `$48` — `Consultation, precision scissor and clipper work, hot-lather neck shave, and matte styling finish.`
    * `Skin Fade & Lineup` — `45 min` — `$52` — `Precision zero-gap or drop fade blended into textured top length with crisp razor detailing.`
    * `Beard Sculpt & Hot Towel` — `30 min` — `$34` — `Shape calibration, shear detailing, steamed eucalyptus towel, and cold-pressed beard oil.`
    * `Cut & Beard Combo` — `75 min` — `$76` — `Full haircut and complete beard service in one unhurried block.`
    * `Traditional Straight Shave` — `40 min` — `$46` — `Multi-towel prep, rich lather, close single-pass or two-pass shave, and alum/balm recovery.`
* **Craft & Philosophy Section (`#craft`):**
  * Heading: `Built around the craft, not the clock.`
  * Copy: `Walk-in chains rush ten heads an hour and leave you guessing next time. We keep chairs spaced, notes recorded for every client, and standards consistent from first visit to fiftieth.`
  * Highlights: `Client cut notes saved`, `Unrushed chair blocks`, `Small-batch grooming goods`
* **Grooming Goods Preview (`#shop`):**
  * Heading: `Take the finish home`
  * Items:
    * `Matte Clay Pomade (100g)` — `$26` — `Medium-firm hold with natural dry finish; washes out cleanly with water.`
    * `Cedar & Bergamot Beard Oil (50ml)` — `$28` — `Jojoba and argan blend that softens coarse facial hair without heavy shine.`
* **Hours, Location & Booking CTA (`#location`):**
  * Heading: `Find the chair`
  * Hours: `Tue–Fri: 9:00 AM – 7:00 PM` | `Sat: 8:30 AM – 5:00 PM` | `Sun–Mon: Closed`
  * Address: `418 10 Ave SE, Suite 102` | Phone: `(403) 555-0194` | Email: `bookings@ironwoodgrooming.example`
  * Clearly label these as illustrative contact and location details; do not link them to real-world directions or contact actions.
* **Footer:** Brand mark, short note (`© Ironwood Grooming Co. · Crafted by One Studio`), quick links, and booking trigger.
* **Visible demo notice:** `Fictional barbershop · One Studio portfolio demonstration. No real appointments or purchases.`

## 6. Responsive Layout & Interactions
* **Breakpoints:** Mobile-first (`375px`), tablet (`768px`), desktop (`1280px+`). Single-column stacking on mobile; asymmetric editorial grids on desktop.
* **Interactions:**
  * Sticky or clean top header with mobile menu drawer toggle.
  * Service category filter tabs (`All`, `Haircuts`, `Beard & Shave`) that filter visible services smoothly.
  * Interactive appointment request modal/drawer triggered by any `Book Appointment` / `Book a Chair` CTA, pre-selecting the chosen service when clicked from a service row.
  * Clearly label the booking form as a simulation before submission; ask users to use fictional name/contact details.
  * Form submission state showing a simulated booking summary with selected service, preferred day/time, and client name/contact. Confirmation must explicitly state: `Demo complete. No real appointment has been booked.`

## 7. Functional Requirements
* Semantic HTML5 (`<header>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<nav>`).
* Accessible keyboard navigation (`Esc` closes modal/drawer, focus states visible, proper ARIA labels).
* Custom CSS using the defined color variables; no Tailwind CDN, CSS framework, or unnecessary runtime dependency.
* Client-side JavaScript (`app.js` or inline module) handling service filtering, booking modal state, form validation, and simulated confirmation feedback with zero external dependencies beyond Google Fonts.
* Booking is entirely client-side; do not transmit, persist, or log submitted personal information, send messages, or create real appointments.
* All image paths relative to the example page (e.g., `assets/hero-chair.webp`) with descriptive `alt` text.
* Maintain zero additional spending. Keep all implementation inside `/examples/example-1/`.

## 8. Acceptance Criteria
* Renders cleanly at `375px` width and `1440px` width with zero horizontal overflow.
* Uses `Fraunces` and `Plus Jakarta Sans` and applies all defined CSS custom properties consistently through custom CSS.
* Contains zero placeholder Lorem Ipsum, zero prohibited stock clichés under AGENTS.md, and zero edits outside `/examples/example-1/`.
* Service filter buttons, booking modal open/close/service-preselect, and booking form submission all work without console or runtime errors.
* Fictional-business and booking-simulation disclosures are visible; confirmation never implies a real reservation; no submitted information leaves the page or is persisted.
