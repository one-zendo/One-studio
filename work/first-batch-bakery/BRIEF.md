# First Batch Bakery — BRIEF

One Studio portfolio showcase #2. **Fictional business.** Preview only; publication or commercial use requires founder approval.

## Brief
The founder asked for "a bakery shop website". I interpreted that, in line with Concept 01, as a professional site for a small, independent neighbourhood bakery in Calgary. It should match the business's real scale and put customer convenience, trust and appetite appeal ahead of spectacle.

## Roles and review status
- **Creative lead, builder and self-critic:** Claude (session of 2026-12-01).
- **ChatGPT was not available in this session, so there has been no independent cross-model review.** The screenshots in `review/` are prepared for ChatGPT to act as the critic.
- **Lead rotation:** Spruce was also Claude-led because ChatGPT was unavailable. The next project should be ChatGPT-led.

## Business as defined
- **Name:** First Batch Bakery, the "first batch" out of the oven. Name check (web search, 2026-12-01): no "First Batch" bakery found in Calgary. This is not a trademark search.
- **Place:** Ramsay, Calgary, near 9th Avenue SE in Inglewood. The address is vague and labelled fictional. The phone number is in the reserved 555-01xx range.
- **Scale:** two bakers and one deck oven. Open Wed–Sun, 7 am (7:30 weekends) to 2 pm or sold out. Day-old bread is half price after 1 pm, and leftovers go to a community fridge.
- **Menu and prices (illustrative):** country sourdough $9, seeded rye $10, milk bread $8, butter croissant $4.25, pain au chocolat $4.75, cinnamon bun $5 (weekends), Saskatoon berry pie $28 (two days' notice).
  - The croissant prices follow an online menu snapshot for one Calgary bakery: $4 for a butter croissant and $6 for an almond croissant (Love Sugar and Dough, DoorDash listing found by web search).
  - No published per-loaf sourdough price was found for Calgary. The $9–10 loaf prices are my own estimate.
- **Main customer questions:** What's out of the oven right now? What does it cost? When are you open? Can I make sure I get some?

## Directions explored (rendered studies, 1440 px and 390 px)
1. **A — "The bakery bag" (chosen).** One ink, cobalt #1f3fae, printed on white paper like a stamped bakery bag. Zilla Slab lettering, blue ticking stripes like the bakers' tea towels (the kneading photo has one), and bright food photography. The key journey is an order slip with steppers.
2. **B — "The oven clock" (rejected).** A near-black page with mono type, an amber clock and a dark cinnamon-bun hero, organized around today's bake timetable.
   - **Why it lost:** it was appetizing but read as a coffee roaster or tech brand rather than a neighbourhood shop at 7 am. Its dark, cinematic photography is close to the studio's recurring editorial look, and its "SOLD OUT" tags led with bad news.
   - **What A kept from it:** the live "Today's oven" board, now the functional heart of the first screen.
- **Correction made after the study:** A's study led with a wordmark and a kneading photo, not food. Production puts a full-bleed tray of pain au chocolat behind a printed "bag label" panel that holds the headline and the live oven board.

## Cross-project check
- **Against Spruce (Concept 01):** Spruce uses multi-colour backdrops sampled from its photos, a grotesque display face, and dogs that dissolve into the page. First Batch is a single ink on paper with slab type, bordered photos, stamps and stripes, a printed price board and a receipt-style order slip. Without logos and colours, the two compositions don't resemble each other.
- **Against the editorial formula** (oversized serif headlines, earthy neutrals, warm cinematic photography, thin rules, uppercase labels):
  - There are no earthy neutrals, no uppercase eyebrows and no thin rules; rules are thick 3 px ink.
  - Photography is bright, high-key and daylight.
  - **Overlap to watch:** Zilla Slab is a serif and is used large. It's justified as stamped-bag lettering, but the independent critic should judge it.

## Page architecture
1. Demo disclosure bar, ticking stripe, sticky header.
2. Hero: tray photo with the bag label. It holds the headline, intro and live **Today's oven**: out now, in N minutes, weekends only, or the next bake day on closed days.
3. **The counter:** a printed price board grouping bread, pastry and order-ahead bakes.
4. Ink band about the bakers.
5. **Order ahead:** an order slip with pickup day, bag steppers, pickup window and name/phone, ending in a receipt with an `.ics` calendar file.
   - Rules enforced: order by 6 pm the day before, cinnamon buns on weekends only, pies with two days' notice and at most two, up to six of anything else.
6. Visit (address, hours, FAQ), then footer.
7. On mobile, a Call / Order bar appears only when neither the hero nor the order slip is on screen.

## Asset provenance
- **Photography:** Unsplash (`images.unsplash.com`), used under the Unsplash Licence. Files were downloaded at 2400 px, inspected, then cropped and exported to WebP in `img/`. Source IDs:
  - hero-tray and pain-au-chocolat `photo-1483695028939-5bb13f8648b0`
  - sourdough `photo-1586444248902-2f64eddc13df`
  - rye `photo-1534620808146-d33bb39128b2`
  - milk-loaf `photo-1620921568790-c1cf8984624c`
  - croissant `photo-1623334044303-241021148842`
  - cinnamon-bun `photo-1509365465985-25d11c17e812`
  - berry-pie `photo-1464305795204-6f5bbfc7fb81`
  - kneading `photo-1517686469429-8bdb88b9f907`
  - counter `photo-1517433670267-08bbd4be890f`
- **Provenance gap:** unsplash.com pages are behind a bot check from this environment, so photographer names were not recorded. Verify each ID and add names before any publication.
- **Accuracy caveats:**
  - The berry-pie photo shows mixed berries and strawberries, not Saskatoons.
  - The counter photo shows small price tags from its original shop.
  - Both are disclosed as illustrative stock on the page.
- **Type:** Zilla Slab and Work Sans, from Google Fonts under the SIL Open Font Licence. Self-hosted latin subsets are in `fonts/`.
- **Favicon:** an original vector loaf.

## Verification (2026-12-01, Chromium via Playwright)
- **Live oven** with the clock fixed at Sat 5 Dec, 08:15: sourdough and croissants show "Out now", milk bread "In 45 min", and cinnamon buns are available. On Tuesday (closed), it shows the next bake day.
- **Order journey** on desktop and mobile, with the clock fixed at Tue 1 Dec, 10:00:
  - defaults to Saturday pickup
  - empty submit shows all errors
  - Wednesday disables buns and pie
  - the total is correct ($64.00) and pies are capped at 2
  - receipt, `.ics` download and reset all work
  - **all checks passed**
- **Network and errors:** zero external requests and zero console errors.
- **Keyboard:** the skip link comes first, and the steppers work with Enter.
- **Overflow:** none at 320, 390, 640 (about 225 % zoom), 768, 1024 and 1440 px.
- **Performance** (throttled network, 4× CPU slowdown, local server):
  - LCP 668 ms on desktop and 648 ms on mobile
  - CLS 0.000 and 0.002
  - stepper interaction 12–23 ms
  - about 405 KB transferred on desktop and about 245 KB on mobile
- **Not checked:** WebKit/Safari (not installed here), screen readers, real devices, Lighthouse.

## Open items / unmet criteria
1. **No independent critique yet.**
2. **Prototype ordering.** It is a simulation. For a real client, connect an existing ordering or POS service (for example Square Online or Toast) and pass a real test order before calling it commercial-ready.
3. **Photo provenance and coherence.** Photographer names are not recorded. The stock photos come from different shoots; the counter and cinnamon-bun photos are darker than the rest.
4. **Sold-out data.** The oven board shows the schedule, not real sold-out status; that would need staff input or POS data.
5. **Holiday orders.** No seasonal or holiday pre-order range is included, a deliberate scope choice.

## Self-critique log (Claude)
- **Round 1, rendered and fixed:**
  - Mobile overflowed horizontally because the scrolling day strip widened its grid column.
  - The stamp was clipped under the sticky header, and the label overran the hero photo, so the hero was restructured so the photo grows with the label.
  - Oven times showed "7" instead of "7:00".
  - Board prices rendered too small because of a specificity bug.
  - The footer stripe was missing.
  - The closed-day oven list repeated each time ("7:00 … 7 am").
  - The day strip gave no cue that it scrolls.
- **Round 2:** re-rendered and re-tested. No remaining material deficiency found by the builder. **Final judgement belongs to the independent critic.**

## Run locally
From the repository root, run `python3 -m http.server 8000` and open http://localhost:8000/work/first-batch-bakery/.

## Colour change, 2026-12-02
- **What:** at the founder's request, the single ink changed from cobalt `#1f3fae` to brick-oven red `#a8361b`. Hover and dark states use `#7e2612`, and tints use `#f7e6dd`.
- **Knock-on changes:** body text and muted text moved from navy to warm browns (`#2b1d17` and `#5e4a40`), so no blue remains. The ticking stripes, stamp, borders, focus rings and favicon follow the new ink.
- **Unchanged:** layout, type and behaviour.
- **Contrast:** about 6:1 for red on white and about 13:1 for text on paper.
