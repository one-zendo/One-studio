# Spruce Dog Grooming — BRIEF

One Studio portfolio showcase #1. **Fictional business.** Preview only; publication or commercial use requires founder approval.

## Brief
A professional website for a small, independent neighbourhood dog-grooming salon in Calgary, with branding, photography and appointment booking. It should match the business's real scale and put customer convenience, trust and professional execution ahead of extravagant aesthetics.

## Roles and review status
- **Original production:** recorded in an earlier version of this file as a 2026-12-01 session. That date is after the calendar day of this writing (2026-11-30, America/Edmonton) and is not treated as reliable.
- **Builder pass (2026-11-30):** Saturday hours made consistent, local run path corrected to `work/spruce`, first credits table and Playwright screenshots added. Work was left uncommitted for review.
- **Creative Director review:** 8:56 pm, 2026-11-30, America/Edmonton. Verdict: **FIX**. Notes in `review/CREATIVE-REVIEW.md`.
- **Reviewer:** same evening, 2026-11-30, America/Edmonton. Verdict: **FIXES NEEDED**, no P1s. Notes in `review/REVIEW.md`.
- **This round (R2, 2026-11-30):** addresses the Creative Director's fixes 1–5 and the Reviewer's P2s. Still uncommitted, awaiting re-review.
- An earlier appendix labelled “Independent review — ChatGPT” has been removed. That note said fresh rendering was blocked and that it never independently rendered the page, so it was not an independent review.

## Business as defined
- **Name:** Spruce Dog Grooming, called "Spruce" for short. "Spruce" means *to spruce up*, and spruce trees line Calgary's river parks. Name check (web search, recorded 2026-11-30): no "Spruce Dog" groomer found in Calgary. "Bath & Tidy" already exists in Calgary, so "Tidy"-based names were rejected. This is not a trademark search.
- **Place:** Bridgeland, Calgary, near Bridgeland/Memorial CTrain station. The street address is deliberately vague and labelled fictional. The phone number is in the reserved 555-01xx range.
- **Scale:** one groomer and one bather, about six dogs a day, Tue–Sat. One dog on the table at a time, no heated cage dryers, quiet 8 am slot on Wednesday to Friday for nervous or senior dogs (Tuesday and Saturday 8–10 am are walk-in nail hours).
- **Prices (CAD, illustrative):** full groom $75 / $90 / $110 / $135+ by size; bath & tidy $60 / $70 / $85 / $105+; puppy first groom $45; nail trim $18. Doodle or poodle coat +$15. These follow publicly listed Calgary ranges: full grooms of roughly $70+ for small dogs and $90–150+ for large ones (Dogster Canada price tables; Calgary listings on threebestrated.ca and PAWS Dog Daycare).
- **Audience:** Calgary dog owners within a short drive or walk. Their main tasks are to see the price for *their* dog's size, trust that the dog will be handled kindly, and book quickly on a phone.

## Directions explored (rendered studies, 1440 px and 390 px)
1. **A — "The finished wall" (chosen).** Groomers photograph each finished dog against a painted wall. The page borrows those exact backdrop colours, so each dog seems to sit inside the layout. The hero schnauzer's yellow (#ffd737, sampled from the photo) is the page's own background. Type is Bricolage Grotesque, a characterful grotesque, with Figtree for text. The idea leads with the result owners pay for.
2. **B — "The intake card" (rejected).** A booking-first utility layout: a grid-paper background, a monospaced intake card in the first screen, a forest-green header and process photography.
   - **Why it lost:** it read as a form tool rather than a neighbourhood shop. It showed the process but not the result that makes people book. Its grid-paper and mono-label look was the less memorable of the two.
   - **What A kept from it:** an up-front price estimate showing duration and pick-up time, prices grouped by size, and the plain "text when ready" promise.
- **Fix found in the study:** A's first panel colour didn't match the photo's wall, which broke the illusion. Production samples a section colour from its photo where a photo is the field: the hero yellow from the schnauzer, each wall column from its portrait, the find-us pink from the Samoyed, and linen from the towel-bundle booking photo. The spruce green and the price-section tint are brand colours, not sampled from a photograph. The hero photo's edges are masked into the yellow.
- **Cross-project check against the editorial formula** (oversized serif headlines, earthy neutrals, cinematic warm photography, thin rules, uppercase labels): A uses none of these. Its display face is a sans, its colours are saturated and photo-derived, and its photography is flat, bright studio light. There are no uppercase eyebrows. The rhythm alternates full-bleed colour bands.

## Page architecture
Demo disclosure bar → sticky header (phone, Book; a Find us link appears when the nav is hidden) → yellow hero with the computed **next opening** → "Fresh off the table" wall (five full-height colour columns, staggered, with photos blended into each column's sampled colour; on small screens, full-width colour panels in a keyboard-reachable sideways scroller) → prices with a size picker → "What happens after you hand over the leash" (four steps, salon-table photos, and a nervous-dog note that points to the Wednesday–Friday 8 am slot) → four-step booking (dog, service, time, details) with a live summary, validation, confirmation and an `.ics` calendar file → find us (a pink colour band with the Samoyed, hours and FAQ) → footer with demo disclosure and photographer credits. On mobile, a floating Call / Find us / Book bar appears only when neither the hero's own button nor the booking form is on screen.

## Asset provenance
- **Photography now on the page:** a mix of Unsplash CDN files still in use (teddy, Samoyed, towel-bundle) and Pexels photos added in the 2026-11-30 R2 pass. `img/og.jpg` is a 1200×630 crop of the new Pexels hero. Unused replacements from earlier versions were deleted from `img/` (see below).
- **Licence check method (2026-11-30, America/Edmonton):** unsplash.com photo pages remain blocked here by an Anubis browser check. Pexels photo pages and the Pexels License page (`https://www.pexels.com/license/`) were loaded in this environment: free to use and modify, including commercially; attribution is not required but is appreciated; do not sell unaltered copies or imply endorsement.
- **Credits** (date checked: 2026-11-30, America/Edmonton):

| File(s) | On the page? | Photographer | Source URL | Licence status | How checked |
| --- | --- | --- | --- | --- | --- |
| `hero-640.webp`, `hero-1100.webp`, `og.jpg` (crop) | Yes — hero and share image. Replaced the unverified schnauzer in R2. | Anya Juárez Tenorio | https://www.pexels.com/photo/portrait-of-a-black-dog-on-yellow-background-16622312/ | Pexels License. Photo page and licence page loaded 2026-11-30. | WebFetch of the photo page and `https://www.pexels.com/license/`. Page yellow `#f8b502` resampled from this photo. |
| `teddy-480.webp`, `teddy-760.webp` | Yes — wall | Andy Chasteen | CDN: `photo-1629740067905-bd3f515aa739`. Official unsplash.com page not loaded. | Free-library CDN path. Official unsplash.com page not loaded here. | Embedded EXIF/IPTC Byline “andy chasteen”, copyright “andrew chasteen photo” (Sony ILCE-7SM2). Confirmed in the Reviewer's 2026-11-30 notes. |
| `longcoat-480.webp`, `longcoat-760.webp` | Yes — wall. Replaced the unverified Afghan in R2. | RDNE Stock project | https://www.pexels.com/photo/cute-dog-sitting-on-blue-surface-7516799/ | Pexels License. Photo page and licence page loaded 2026-11-30. | WebFetch of the photo page and licence page. Wall `--tile` `#55aade` sampled from the blue seamless. |
| `doodle-480.webp`, `doodle-760.webp` | Yes — wall (replaces `shihtzu-red-*`, now deleted) | Viridiana Rivera | https://www.pexels.com/photo/dog-with-collar-16623454/ | Pexels License. Photo page and licence page loaded 2026-11-30. | WebFetch of the photo page and licence page. `--tile` `#d08a18` sampled from the marigold wall. |
| `samoyed-480.webp`, `samoyed-760.webp` | Yes — wall, and the find-us colour band | Peri Stojnic (`@peri-stojnic`) | https://unsplash.com/photos/5Vr_RVPfbMI (CDN `photo-1596492784531-6e6eb5ea9993`) | Unsplash License per WallpapersCraft credit page; free-library CDN path. Official unsplash.com page not loaded here. | Official `dl=peri-stojnic-5Vr_RVPfbMI-unsplash.jpg` filename in a public CodePen; matching credit on newyorkdognanny.com; WallpapersCraft lists “Author: Peri Stojnic, License: Unsplash License”. |
| `topknot-480.webp`, `topknot-760.webp` | Yes — wall, titled “Topknot”. Replaced the unverified bow shih tzu in R2. | Erwin Bosman | https://www.pexels.com/photo/adorable-yorkshire-terrier-puppy-portrait-32476517/ | Pexels License. Photo page and licence page loaded 2026-11-30. | WebFetch of the photo page and licence page. `--tile` `#f2e6d6` sampled from the beige backdrop. |
| `visit-nails-700.webp`, `visit-nails-1200.webp` | Yes — visit | Goochie Poochie Grooming | https://www.pexels.com/photo/woman-trimming-dogs-nails-19145889/ | Pexels License. Photo page and licence page loaded 2026-11-30. | WebFetch of the photo page and licence page. |
| `visit-table-700.webp`, `visit-table-1200.webp` | Yes — visit | Goochie Poochie Grooming | https://www.pexels.com/photo/groomer-working-with-dog-19145885/ | Pexels License. Photo page and licence page loaded 2026-11-30. | WebFetch of the photo page and licence page. |
| `bundle-560.webp`, `bundle-900.webp` | Yes — booking sidebar | Erda Estremera | CDN: `photo-1520087619250-584c0cbd35e8`. Official unsplash.com page not loaded. | Free-library CDN path. Official unsplash.com page not loaded here. | Embedded EXIF/IPTC Byline “ERDA-ESTREMERA” (Nikon D300). Confirmed in the Reviewer's 2026-11-30 notes. |

- **Deleted from `img/` in R2** (no longer referenced): `schnauzer-640.webp`, `schnauzer-1100.webp`, `afghan-480.webp`, `afghan-760.webp`, `shihtzu-bow-480.webp`, `shihtzu-bow-760.webp`, `shihtzu-red-480.webp`, `shihtzu-red-760.webp`, `bath-700.webp`, `bath-1200.webp`, `towel-700.webp`, `towel-1200.webp`, `park-800.webp`, `park-1600.webp`. The previous `og.jpg` was overwritten with a crop of the new hero.
- **Disclosure:** the site says the photos are illustrative stock, not dogs groomed by this salon. For a real client, the concept is designed to run on the client's own phone photos against a painted wall.
- **Type:** Bricolage Grotesque and Figtree, from Google Fonts under the SIL Open Font Licence. Self-hosted latin subsets are in `fonts/`.
- **Favicon:** an original vector (spruce silhouette).

## Verification (original production pass)
The source file dated the following figures 2026-12-01, which is after the calendar day of this writing (2026-11-30, America/Edmonton). The date is not treated as reliable. The measurements themselves were not repeated in the 2026-11-30 R1 or R2 passes except where a later section says so.

### Original production pass (Chromium via Playwright)
- **Booking journey,** desktop 1440 and mobile 390: hero next opening, validation and focus on the first error, price and estimate updates, slot availability, confirmation, `.ics` download, reset. **All checks passed.**
- **Network and errors:** zero external requests and zero console errors.
- **Keyboard:** the skip link, radio groups (Space and arrow keys), Enter to advance, and visible focus rings all passed.
- **Overflow:** no horizontal overflow at 320, 390, 768, 1024 and 1440 px, nor at about 225 % zoom.
- **Performance** (throttled network, 4× CPU slowdown, local server):
  - LCP 768 ms on desktop and 704 ms on mobile
  - CLS 0.001 and 0.003
  - size-change interaction about 14 ms
  - about 300 KB transferred on desktop and about 225 KB on mobile, excluding the HTML
- **Not checked:** WebKit/Safari (not installed here), screen readers, real devices, Lighthouse.

## Open items / unmet criteria
1. **Unsplash pages still not loaded here.** The three Unsplash photos still on the page (teddy / Andy Chasteen, Samoyed / Peri Stojnic, bundle / Erda Estremera) have recorded photographer names, but official unsplash.com photo pages could not be loaded from this environment (Anubis). They use the free-library CDN path. The three photos that previously had no recorded page or licence (schnauzer hero and share image, Afghan, bow shih tzu) were replaced in R2 with Pexels photos whose pages and the Pexels License page were loaded on 2026-11-30, and those old files were deleted.
2. **Prototype booking.** It is a simulation for a fictional business. For a real client, connect an existing scheduler (for example the salon's grooming software or Square Appointments) and pass a real test booking before calling it commercial-ready.
3. **Photo set coherence:** the stock portraits still come from different shoots, so backdrop textures and lighting vary slightly. A real client's single painted wall would fix this.
4. **Brand mark:** the brand is a wordmark only. No logo system was developed beyond the favicon, which was judged proportionate to a one-location shop.
5. **Desktop hero spacing:** there is generous empty space above the headline at 1440 × 900. This is a subjective choice and was left as is.

## Self-critique log (Claude)
- **Round 1, rendered and fixed:**
  - The hero photo's top edge was visible, so it is now masked.
  - The mobile hero cropped the schnauzer to its eyes, so it now uses a square crop.
  - The mobile action bar duplicated the hero CTA, so it now appears only once the hero is off screen.
  - The footer wordmark was collapsed by a specificity bug.
  - Hours text wrapped awkwardly.
  - The add-on checkboxes inherited the bold block label style.
  - The default coat silently added the $15 doodle fee to every dog; the default is now "Not sure yet".
  - The summary didn't show a time preselected from "Book this time".
- **Round 2:** re-rendered. No remaining material deficiency found by the builder. **Final judgement belongs to the independent critic.**

## Saturday hours decision (2026-11-30)
The hero fallback and fact list already said “Tuesday to Saturday, 8 am – 5 pm” / “Tue–Sat 8 am – 5 pm”. The hours table and `closingMinutes()` closed Saturday at 4 pm. **Standardised on Saturday 8 am – 5 pm, same as Tuesday–Friday.**

Why this is more coherent: `START_TIMES` always includes a 3:00 pm drop-off, and a small full groom is 2 hours, so a 3:00 pm start is designed to finish at 5:00 pm (“most grooms take two to three hours”). Under the old 4 pm Saturday close, that 3:00 pm slot was marked “too late” for a small full groom, and a 1:30 pm slot was too late for a large full groom (3 hours). Six start times also match the brief of about six dogs a day, including Saturday. There is no JSON-LD / schema hours block. Footer hours are only mentioned as illustrative, not as a second timetable.

Edits: `index.html` hours table Saturday row (8 am – 5 pm); `app.js` `closingMinutes()` now always returns `17 * 60`. Hero, walk-in-nails copy, booking slot generation and footer were already consistent with 5 pm or did not state a Saturday close.

## Verification (2026-11-30, Chromium via Playwright, America/Edmonton)
Rendered from `http://127.0.0.1:8000/work/spruce/` (repository root `python3 -m http.server 8000`). Viewport 1280×800 and 390×844. Time zone set to America/Edmonton.
- **Hours / next opening:** hours table reads Saturday 8 am – 5 pm on both widths. Hero facts read “Tue–Sat 8 am – 5 pm”. At the time of the check (Monday evening, 30 Nov 2026), the computed next opening was “Tue, Dec 1 · 8:00 am”. `closingMinutes()` returned 1020 (17:00) for both Saturday 5 Dec 2026 and Tuesday 1 Dec 2026. A Saturday 15:00 slot for a 120-minute small full groom was not “too late” (ends 17:00); a Saturday 15:00 slot for a 180-minute large full groom was “too late”; a Saturday 13:30 large full groom was not “too late” on time (that date’s 13:30 slot was simulated as booked).
- **Booking journey,** desktop 1280 and mobile 390: empty-step validation showed the dog-name error and focused `#dog-name`; service, time (preselected 8:00 am on Tue 1 Dec, with a 3:00 pm “pick-up ~5 pm” slot also available for a small full groom), details, confirmation for “Maple” (“See you and Maple on Tuesday, December 1.”), and an `.ics` download (`spruce-spr-8620.ics`) containing `BEGIN:VCALENDAR`, `America/Edmonton`, drop-off 8:00 am, pick-up 10:00 am, and demo wording. **These observed checks passed.**
- **Network and errors:** zero console errors and zero page errors on desktop and mobile.
- **Keyboard (desktop):** skip link received first Tab; subsequent Tab stops showed a 3 px solid `#1d5c40` focus outline. In-page fragment targets (`#main`, `#prices`, `#visit`, `#find-us`, `#book`, `#about-demo`) all exist. `tel:+14035550142` and the OpenStreetMap Bridgeland link are the only non-fragment / non-relative links.
- **Overflow:** no horizontal overflow at 1280 or 390 px (`scrollWidth === clientWidth`).
- **Labels preserved:** `meta robots` is `noindex,nofollow`; the demo bar and footer still describe a fictional salon and simulated booking.
- **Screenshots** saved in `review/`: `desktop-1280.png`, `mobile-390.png`, `mobile-390-prices.png`, `mobile-390-book.png`, plus booking states `desktop-book-*.png` and `mobile-book-*.png` (validation, steps 1–4, confirmation).
- **Not checked in this pass:** WebKit/Safari, screen readers, real devices, Lighthouse, zoom/overflow at 320/768/1024/1440 (only 1280 and 390 were re-rendered), performance timings.

## Self-critique log (2026-11-30 builder pass, R1)
- Saturday hours conflict resolved as above; confirmed in the rendered hours table and in live `closingMinutes` / `slotsFor` evaluation.
- Stale local-run path in this file corrected to `work/spruce`.
- Photo credits table added; at that point six photographer names were unconfirmed because unsplash.com pages are blocked here, and no assets were swapped.
- Re-rendered and walked the booking flow in Chromium. No functional break found in the R1 checks.

## Round 2 changes (2026-11-30, America/Edmonton)
Addressed the Creative Director's FIX (rendered about 8:56 pm), the Reviewer's FIXES NEEDED (no P1s), and the later instruction to replace the three photos that had no confirmed licence.
- **Wall:** rebuilt as full-height colour columns with square-cornered photos blended into each `--tile`, captions and prices sitting on that colour, stagger kept. On small screens each look is a full-width colour panel. The scroller is a labelled `role="region"` with `tabindex="0"`.
- **Looks:** “Face, feet & tidy” (same dog/cut as Teddy trim) replaced with “Doodle clip” (Viridiana Rivera, Pexels License). The unverified Afghan was replaced with a long-coated dog on a blue seamless (RDNE Stock project, Pexels License), still titled “Long-coat brush-out”. The unverified bow shih tzu was replaced with a Yorkshire terrier that has a visible topknot (Erwin Bosman, Pexels License), titled “Topknot”.
- **Hero:** the unverified schnauzer was replaced with a black dog on a yellow wall (Anya Juárez Tenorio, Pexels License). Page yellow was resampled to `#f8b502`. `og.jpg` was regenerated from this photo. On mobile, the kicker and title come first; the photograph is 240 px with a 16 px bottom feather; the next-opening card and Book this time button fit a 390×844 first screen.
- **Visit:** home-bathroom and pet-bed photos replaced with bright salon-table shots by Goochie Poochie Grooming (Pexels License). The photo column stretches with the copy so it does not leave an empty green field at 1440.
- **Find us:** the dark park photograph was replaced with a pink colour band (sampled from the Samoyed) and the Samoyed blended into it, in the same manner as the hero.
- **Copy cleanup:** the quiet 8 am slot is now offered Wednesday to Friday, so it no longer clashes with Tuesday and Saturday walk-in nails (8–10 am). Footer credits name the photographers of every photo still on the page.
- **Reviewer P2s:** logo `aria-label` is “Spruce Dog Grooming · Bridgeland, home”. Mobile has a Find us control in the floating bar, and a Find us header link when the nav is hidden. Andy Chasteen and Erda Estremera are credited for the photos that remain.
- **Template tidy:** unused images were deleted from `img/`; business details are commented at the top of `index.html` and `app.js`; the concept-preview bar is an `<aside>` landmark. No packaging work was done.
- **This file:** future 2026-12-01 dates and the “no independent review yet” claim were corrected; the ChatGPT appendix was removed because it did not render the page; section-colour sampling is described as it actually is.

## Verification (R2, 2026-11-30, Chromium via Playwright, America/Edmonton)
Rendered from `http://127.0.0.1:8000/work/spruce/` (repository root `python3 -m http.server 8000`, left running). Viewports 1440×900, 1280×800 and 390×844. Time zone America/Edmonton.
- **Hours / next opening:** hours table reads Saturday 8 am – 5 pm. The nervous-dog note offers the 8 am slot Wednesday to Friday. At the time of the check (Monday evening, 30 Nov 2026) the computed next opening was “Tue, Dec 1 · 8:00 am”.
- **Booking journey,** desktop 1440 and mobile 390: empty-step validation showed the dog-name error and focused `#dog-name`; service, time, details, confirmation for “Maple”, and an `.ics` download. **These observed checks passed.**
- **Network and errors:** zero console errors and zero page errors at 1440, 1280 and 390.
- **Keyboard (desktop 1440):** skip link received first Tab; subsequent Tab stops showed a visible focus outline.
- **Overflow:** no horizontal overflow at 1440, 1280 or 390 (`scrollWidth` ≤ `clientWidth` + 1).
- **Mobile first screen (390×844):** the next-opening “Book this time” button was fully inside the viewport. The hero photograph was 240 px tall.
- **Visit column (1440):** the photo column height matched the copy column (difference under 80 px); no empty green field under the photos.
- **axe-core** (axe-playwright-python, same Chromium session): after changing the demo bar to an `<aside aria-label="Concept preview notice">`, **0 violations at 1440 and at 390**, including no serious or critical issues. A first run, before that change, had one moderate `region` violation on `.demo-bar`.
- **Labels preserved:** `meta robots` is `noindex,nofollow`; the demo bar and footer still describe a fictional salon and simulated booking.
- **Screenshots** saved in `review/`: `r2-desktop-1440.png`, `r2-desktop-1440-first-screen.png`, `r2-desktop-1280.png`, `r2-desktop-1280-first-screen.png`, `r2-mobile-390.png`, `r2-mobile-390x844-first-screen.png`, `r2-wall-desktop-1440.png`, `r2-wall-mobile-390.png`, `r2-wall-mobile-390-doodle.png`, `r2-visit-desktop-1440.png`, `r2-visit-mobile-390.png`, `r2-find-desktop-1440.png`, `r2-find-mobile-390.png`, `r2-mobile-390-bar.png`, plus booking states `r2-desktop-book-*.png` and `r2-mobile-book-*.png` (validation, steps 2–3, confirmation).
- **Not checked in this pass:** WebKit/Safari, screen readers, real devices, Lighthouse, zoom at 320.

## Run locally
From the repository root (`/workspace/One-studio`), run `python3 -m http.server 8000` and open http://localhost:8000/work/spruce/. Opening `index.html` directly from disk also works.
