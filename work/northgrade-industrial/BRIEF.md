# Northgrade Industrial — BRIEF (public, non-sensitive)

One Studio portfolio concept 06. **Fictional business.** No client information.

## Brief
The founder asked for "an Industrial/Construction website". I read that as a mid-size Calgary industrial contractor. Its clients are developers, owner-operators and general contractors, who read drawings, schedules and transmittals every day.

## Ownership and review
Claude did planning, direction, design, build and QA, following AGENTS.md and AI-WORKFLOW.md. There has been no independent review.

## Business as defined
- **Name:** Northgrade Industrial. It builds tilt-up concrete warehouses and pre-engineered steel buildings, and does slab-and-foundation packages, from 10,000 to 150,000 sq ft. It self-performs concrete.
- **Location:** Foothills Industrial, Calgary. The address is fictional and the phone number is in the 555 range.
- **Name check:** a web search on 2026-12-02 found no "Northgrade" contractor in Calgary. This is not a trademark search.
- **Main customer tasks:**
  - judge capability;
  - get an order-of-magnitude cost and schedule for their building;
  - request a bid.

## Direction
**"The drawing set."**
- The navigation is a sheet index, and a live title block shows which sheet you're on.
- Photos are marked up with gridline bubbles, dimension strings, leader callouts and a revision cloud.
- S-101 draws your building's plan to scale on a column grid, with the panel joints or columns, dock doors on the south wall, a hatched office and dimension lines. Cost lines and a Gantt-style schedule update with it.
- The bid request is a transmittal that encloses the sketch.
- **Palette:** drafting paper with a faint grid, black ink, and a single site-marker orange used only for callouts and actions.
- **Type:** Barlow Condensed for drawing titles, IBM Plex Mono for drawing text, IBM Plex Sans for reading.
- **Avoided:** a big headline on the left; the company statement is written as "General notes".

**Rejected alternative (not built):** a dark "heavy equipment" hero with large type. That is the standard trades template, and the founder specifically asked for more original work.

## Cost model (illustrative only)
- **Base rates per sq ft:** tilt-up $120, pre-engineered steel $96, slab-only $24.
- **Adjustments:** clear-height factors of 1, 1.06 and 1.12, plus a small-building premium of up to +14%.
- **Allowances:** site work $6/sq ft, dock positions $28,000 each, office $185/sq ft, ESFR sprinklers $4.50/sq ft.
- **Range shown:** −10% to +12%.
- **Basis:** loosely informed by published 2026 US warehouse guides found by web search (shell about $40–120 per sq ft, sprinklers about $1.50–2.50 per sq ft), adjusted upward for Calgary and CAD. I found no Calgary-specific tilt-up rate, so this needs a quantity surveyor before any real use. The page says "a guide only, not a quote".

## Assets
- **Photos:** Unsplash, `images.unsplash.com`, under the Unsplash Licence. All were inspected and cropped. Source IDs:
  - slab crew `photo-1541888946425-d81bb19240f5`
  - excavation `photo-1517089596392-fb9a9033e05b`
  - rebar `photo-1504307651254-35680f356dfd`
  - ironworkers `photo-1531834685032-c34bf0d84c77`
  - welding `photo-1504917595217-d4dc5ebe6122`
  - warehouse `photo-1587293852726-70cdb56c2866`
- **Excluded:** a drafting photo with a visible company logo, and residential tower shots.
- **Photographer names:** not recorded, because unsplash.com is behind a bot check from this environment.
- **Drawing markup** is original SVG.
- **Fonts:** SIL OFL, self-hosted.

## Verification (2026-12-02, Chromium)
All 44 checks passed:
- **Title block:** it follows the current sheet, and the sheet index marks it.
- **Estimator:** area changes the cost; the plan draws 6 → 18 docks; docks are capped when the wall is full.
- **Building systems:** slab-only drops walls and docks, steel shows "Erect steel", and the sketch summary follows the inputs.
- **Plan description:** the plan has a text description.
- **Transmittal:** it validates (an invalid email is rejected), issues with the sketch enclosed, and resets.
- **Safety counter:** renders.
- **Keyboard:** works throughout.
- **Page-wide:** no overflow from 320 to 1440 px; no external requests or console errors.
- **Performance** (throttled): LCP about 0.7–0.9 s, CLS 0.

**Not checked:** Safari, screen readers, real devices.

## Open items
- On phones, the photo callouts are hidden because they would be cropped; the general notes cover the same points.
- The plan's in-drawing labels are small on phones. The cost table carries the same numbers.

## Restored (2026-12-02)
Removed from the portfolio in commit c5c071b along with Little Swatch, then restored at the founder's request. The case study was rebuilt on the current site template and wording; the sample site itself is unchanged.
