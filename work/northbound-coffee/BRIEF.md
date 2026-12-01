# Northbound Coffee — BRIEF (public, non-sensitive)

One Studio portfolio concept 05. **Fictional business.** No client information. Publication or commercial use of any client work still requires founder approval.

## Brief
The founder asked: "Create a website for a coffee shop and add to portfolio." I interpreted it, in line with the other concepts, as a small independent café in Calgary.

## Ownership and review
- Claude: planning, direction, design, build and technical QA, in one pass, following AGENTS.md and AI-WORKFLOW.md.
- **No independent review has happened.** Targeted review by ChatGPT is available if the founder wants it.

## Business as defined
- **Name:** Northbound Coffee, a small coffee bar beside Sunnyside CTrain station (Red Line, northbound to Tuscany). Name check (web search, 2026-12-01): no "Northbound Coffee" found in Calgary. This is not a trademark search.
- **Place:** Sunnyside station is real; the café, its address and its 555 phone number are fictional.
- **Audience:** commuters who want their usual drink without missing the train, plus neighbours who stay to work or meet.
- **Prices (illustrative):** latte $5.25–6.50, drip $3.00–4.00, oat or almond milk +$0.75.
  - Public sources found by web search (December 2026) put independent Calgary lattes and cappuccinos at about $5.50–7.00 and drip at about $3.50. These were a 2026 Cities Insider guide and undated Calgary café menus on MenuPix; some sources were national or undated.
  - Hours: Mon–Fri 6:30–3, Sat–Sun 8–3.

## Directions explored (rendered studies, 1440 px and 390 px)
1. **A — "Departure board" (chosen).** Amber dot-matrix type (Doto) on a navy board. The headline names the next train you can still order for, and ordering is timed to your train. It solves the business's specific problem: coffee without missing the train.
2. **B — "Sunny side" (rejected).** A white page with large serif headlines (Instrument Serif), a sunlit espresso photo and a busyness chart.
   - **Why it lost:** it was attractive but generic, and its oversized serif on warm neutrals repeats the editorial formula DESIGN-PRINCIPLE.md flags.
   - **What A kept from it:** the "how busy it usually is" chart, for people staying.
- **Recomposition after the cross-project check:** Study A put a light page beside a dark panel, the same skeleton as Lugboard Electric's first screen. Production uses a full-width navy board band with the live departures, then an edge-to-edge strip of three photos.
- **Type fix:** Doto draws ":" and "." as crosses, so they are drawn in CSS as LED dots. Screen readers still get the real characters.

## Asset provenance
- **Photography:** Unsplash (`images.unsplash.com`), used under the Unsplash Licence. Files were inspected, cropped and exported to WebP in `img/`. Source IDs:
  - barista `photo-1507914464562-6ff4ac29692f`
  - room `photo-1521017432531-fbd92d768814`
  - pourover `photo-1442512595331-e89e73853f31`
  - espresso `photo-1559496417-e7f25cb247f3`
  - flat-white `photo-1541167760496-1628856ab772`
  - iced-latte `photo-1517701604599-bb29b565090c`
  - drip `photo-1544787219-7f47ccb76574`
  - window-seat `photo-1534040385115-33dcb3acba5b`
- **Excluded photos:** shots showing other cafés' names or logos (Gravity, Stir, a Square terminal) and another café's distinctive "Destination / Departure" menu board.
- **Provenance gap:** unsplash.com pages are behind a bot check from this environment, so photographer names were not recorded. Verify the IDs and add credits before any commercial use.
- **Type:** Doto and Familjen Grotesk, under the SIL Open Font Licence, self-hosted.
- **Favicon:** an original dot-matrix "N".

## Verification (2026-12-01, Chromium via Playwright)
All checks passed:
- **Simulated clock:**
  - Tuesday 7:20 am: the hero names the next orderable train, and the board shows at most one walk-up-only train.
  - Tuesday 4 pm: the board says the café is closed and shows Wednesday's trains.
  - Saturday 7 am: opens at 8, and the busyness chart defaults to weekends.
- **Order journey,** desktop and mobile:
  - "Order for the …" preselects that train.
  - An empty order shows errors.
  - Drink prices are correct: oat flat white with an extra shot is $7.00, and iced latte has no 8 oz.
  - Totals, the own-cup discount and item removal are correct.
  - Switching direction works, the receipt appears, and the saved "usual" persists after reload.
  - No external requests and no console errors.
- **Keyboard:** the skip link comes first, a drink can be added with Enter, and removing an item returns focus to the builder.
- **Overflow:** none at 320, 390, 640 (about 225 % zoom), 768, 1024 and 1440 px.
- **Performance** (throttled network, 4× CPU slowdown, local server):
  - LCP about 640 ms on desktop and 600 ms on mobile
  - CLS 0.007 and 0.019
  - about 220 KB transferred on desktop and 185 KB on mobile
- **Not checked:** WebKit/Safari (not installed), screen readers, real devices.

## Open items
1. Train times are a made-up pattern. A real build would read Calgary Transit's open GTFS schedule data and must link to the official source.
2. Ordering is simulated. A real café would connect its existing POS online ordering and pass a real test order.
3. Busyness is a fixed typical pattern, not live data.
4. Photographer credits are missing (see above).
