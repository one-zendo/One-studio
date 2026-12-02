# Little Swatch Hair & Beauty — BRIEF (public, non-sensitive)

One Studio portfolio concept 06. **Fictional business.** No client information.

## Brief
The founder asked: "Make a website for hair and beauty salon. Add it to portfolio." I interpreted it as a small independent hair and beauty salon in Calgary, sized like the other concepts.

## Ownership and review
- Claude did planning, direction, design, build and technical QA in one pass, following AGENTS.md and AI-WORKFLOW.md.
- **No independent review has happened.**

## Business as defined
- **Name:** Little Swatch Hair & Beauty. It's a four-chair salon on 33rd Avenue SW, Marda Loop: three stylists and one beauty therapist, open Tue–Sat with late nights Thursday and Friday.
- **Name check:** a web search on 2026-12-01 found no salon called "Little Swatch". This is not a trademark search.
- **Location:** Marda Loop is a real Calgary salon district. The salon, its address and its 555 phone number are fictional.
- **Audience and main task:** anyone booking colour who doesn't know what to ask for, how long it takes or what it costs. Second: quick cuts and beauty services.
- **Prices (illustrative):**
  - cut and blow-dry from $65
  - balayage from $200
  - gel manicure $50
  - Calgary listings found in December 2026 show women's cuts at about $40–87 and balayage at about $100–150+ at budget salons. This salon sits mid-market. No Calgary brow or gel figures were found, so those prices are my estimates.
- **Patch test:** the salon tests 48 hours before a first colour, or when it has been six months since the last one. This is common salon and manufacturer practice found in web sources, mostly UK/US. It is **not** a Canadian legal requirement; Health Canada lists PPD as restricted.

## Directions explored (rendered studies, 1440 px and 390 px)
1. **A — "Swatch ring" (chosen).**
   - Hair-tone strips are the only graphic device, and they double as the shade finder's controls.
   - Headlines pair a tall condensed word with a wide one, both set in Anybody, a variable-width typeface.
   - **Why it won:** it solves the salon's hardest booking question (colour) and looks like no other concept in the portfolio.
2. **B — "Four chairs" (rejected).**
   - A blush page with light Outfit type, an arched team photo and "book your stylist" cards.
   - **Why it lost:** it was friendly but generic, close to a booking-platform template, and its blush plus light type leaned on the warm-neutral formula.
   - **What A kept from it:** choosing a stylist, limited to the people who do that service.

## Asset provenance
- **Photos:** Unsplash, `images.unsplash.com`, under the Unsplash Licence. All files were inspected, cropped and exported to WebP. Source IDs:
  - blowdry `photo-1562322140-8baeececf3df`
  - team `photo-1559599101-f09722fb4948`
  - wash `photo-1595476108010-b4d1f102b1b1`
  - waves `photo-1522337360788-8b13dee7a37e`
  - updo `photo-1582095133179-bfd08e2fc6b3`
  - nails `photo-1607779097040-26e80aa78e66`
  - facial `photo-1570172619644-dfd03ed5d881`
  - curls `photo-1519699047748-de8e457a634e`
- **Photo gaps:** photographer names were not recorded because unsplash.com sits behind a bot check from this environment.
- **Team names:** the names are fictional, and the page says they are not matched to the people in the photos.
- **Type:** Anybody and Hanken Grotesk, under the SIL Open Font Licence, self-hosted.
- **Favicon:** an original swatch fan.

## Verification (2026-12-01, Chromium via Playwright)
All checks passed.
- **Shade finder:**
  - Dark brown to "lighter" gives balayage at $220–265 for shoulder length. Length changes the price.
  - Dark to bright blonde gives a free consultation with an honest note.
  - Grey to blend gives grey blending.
  - Blonde to shinier gives gloss.
- **Booking:**
  - "Book this" carries the suggestion into the booking form.
  - A first colour can't be booked within 48 hours, and the patch-test date is stated, including "today, before we close".
  - A regular client can book sooner.
  - Only stylists who do the service are offered, so Dani appears only for beauty services.
  - Empty fields show errors. Confirmation, the `.ics` calendar file and reset all work.
  - Gel manicure hides the hair-length question and shows $50.
- **Page-wide checks:**
  - no external requests and no console errors
  - keyboard: skip link, arrow keys through swatches, visible focus ring
  - no overflow at 320, 390, 640 (about 225 % zoom), 768, 1024 and 1440 px
- **Performance** (throttled):
  - LCP about 780 ms on desktop and 710 ms on mobile
  - CLS 0.001 on desktop and 0.005 on mobile
  - about 240 KB transferred on desktop and 170 KB on mobile
- **Not checked:** Safari/WebKit (not installed), screen readers and real devices.

## Open items
1. Booking is simulated. A real salon would link its existing booking system (for example Fresha, Square or Vagaro) and pass a real test booking.
2. Shade logic is simplified guidance. A real salon's colourists should review the rules and prices.
3. Photographer credits are missing.

## Rework (v2), 2026-12-01: "the page is the consultation"
**Why:** the founder pointed out that all of Claude's concepts shared one template under different skins:
- the same section order (demo bar, header with nav and button, split hero, prices, a tool in a card, a dark band, booking, three-column find-us, footer, mobile bar);
- the same day-chip and time-grid booking.

Earlier cross-project checks compared colour, type and the first screen, not page structure, so they missed it.

**What changed:**
- **No template sections.** The first screen is the first question, "Start with your hair as it is today", with six tall hair-colour strands beside it.
- **Every answer is a strand.** Each one opens the next question:
  - goals are strands fading from your colour to the target;
  - lengths are strands hanging from a rail.
  - Cuts, brows, nails and facials skip straight to the answer.
- **Your swatch so far** stays in the header, and each answer chip jumps back to its question. Changing an answer updates the result.
- **The answer is painted** from your colour to your goal. It shows the service, time, price, who does it, and **three real openings as tickets**. Tap one, add name and phone, done. There is no day or time grid. The 48-hour patch-test rule still applies.
- **The salon** (photo reel, team, hours, address) is written as sentences, with the price list and small print in drawers.

**What was kept:** the name, hair-tone palette, Anybody and Hanken Grotesk, the photos, and the tested pricing, suggestion, staff and patch-test logic.

**Verified (Chromium):**
- Only question 1 shows at first; on desktop all six strands fit the first screen.
- Each answer reveals the next, and the tracker follows.
- Balayage comes out at $220–265 with Mel, Jo or Sasha.
- A first colour's three openings are all at least 48 hours out, and regulars see sooner ones.
- "Later times" adds three more.
- Changing the goal updates the answer (to a consultation when the goal is dark to bright blonde).
- Errors, the patch-test date, confirmation, the `.ics` file and "Start again" all work.
- The Gel nails and Curly cut shortcuts work, and the price drawer lists all services.
- Keyboard works: arrow keys choose a colour, and choosing reveals the next question.
- No overflow at 320–1440 px with the answer open.
- No external requests or console errors.
- LCP about 0.65–0.7 s and CLS 0.001 (throttled).

**One fix from review:** focused openings were hidden under the sticky header, so the page now sets scroll padding.

**Not checked:** Safari, screen readers, real devices. No independent review.

## Rework (v3), 2026-12-01: "a mirror and a book"
**Why:** the founder said v2 was "too simple", and that every concept still opened with big text on the left. They asked for something more original.

**Idea:** build the page from two objects every salon has.
- **The mirror.** An arched, brass-framed salon mirror holds a real photo of long hair (Unsplash `photo-1522337360788-8b13dee7a37e`). The browser recolours the hair live on a canvas as you pick:
  - one of ten shades from a hanging swatch ring;
  - one of four techniques: balayage (painted through the lengths), all over (with a soft root for light shades), highlights (lifts strands that are already light) or gloss (a sheer tint).
  - A draggable line compares before and after.
- **The ticket** beside the mirror turns the look into a service, time, price by length, and who does it. Pastels and very light all-over blonde route to a free consultation.
- **The book.** The salon's day, one column per stylist who does that service, with other clients, lunch and gaps. Your appointment is a block painted from your current colour to your new one, dropped into any gap that fits. First colours can't be booked within 48 hours and get a patch-test date.
- **The salon.** A drawn floor plan (three chairs, wash basins, beauty room, desk, window on 33rd Ave), the team, hours, and drawers for prices and small print.
- **Type** stays small and signage-like. There is no large left-aligned headline anywhere.

**How the hair mask was made:** in Python, by classifying pixels on hue, saturation and lightness, then excluding the wall, sweater and hands, with manual exclusions for one hand and stray specks. It is softened and saved as `img/mirror-mask.png` (42 KB).

**Known limit:** very light all-over blonde shows the mask's edges at full size, so it is offered as a consultation and drawn with a soft root.

**Studies:** I prototyped recolouring offline (Python, three iterations) before committing to the concept, because the concept fails if the try-on is unconvincing. The alternative "appointment book as the homepage" was folded in as the second half.

**Verified (Chromium):**
- On a 1440×900 screen, the mirror, ticket and whole swatch ring fit the first screen.
- Picking soft black measurably darkens the hair (sampled pixel 235,173,99 → 78,66,61).
- Look-to-service mapping works, lilac goes to a free consultation, and length changes the price.
- The compare slider works with the mouse and arrow keys.
- The look carries into the book, and only the right stylists get columns.
- Tomorrow is blocked for a first colour, and regulars can book it.
- Tapping or pressing Enter on a gap places the block. No free slot overlaps a booked block.
- Errors, confirmation, the `.ics` file, a beauty service (Dani only) and the price drawer all work.
- No overflow from 320 to 1440 px. No external requests or console errors.
- **Performance** (throttled): LCP 0.87–0.96 s, CLS 0.000 after preloading fonts and reserving the mobile ring's height, and recolour interaction about 80–110 ms at 4× CPU slowdown.

**Not checked:** Safari, screen readers, real devices. No independent review.

---

## v4 — "Two rooms, one visit" (2026-12-02)

**Founder feedback on v3 and earlier:** v2 was "too simple", every concept had a big block of text on the left, and the work should be more original. The new brief was "Remake Salon and Beauty Website".

**Insight:** a hair-and-beauty salon's real advantage over a hair-only salon is that colour clients sit for 20–45 minutes while it processes. The beauty room can do their hands or feet in that time. No booking flow I know of shows this, so the website does.

**Direction:**
- **The page is the salon floor:** the hair chair's menu on one side, the beauty room's on the other, and a narrow "Your visit" spine between them. There's no headline block; the first screen is the services.
- **The spine draws a two-lane timeline** (hair chair, beauty room).
  - Colour is split into application, a hatched processing gap, and rinse and finish.
  - Manicures and pedicures are placed during the colour; facials and brows (you need to lie back or keep still) are placed before or after the hair.
  - Totals show when you leave, the time saved by doing both together, and the estimate.
- **Rules:**
  - first-colour clients aren't offered days less than 48 hours away (patch test), and the confirmation gives the patch-test date;
  - visits that run past closing are blocked.
- **Room colours:** copper `#b4532a` for hair and berry `#a8466a` for beauty, carried through to the timeline lanes.
- **Layout:** three columns on desktop; at ≤1180 px the rooms stack beside the spine; at ≤760 px the spine becomes a bottom sheet with a one-line summary.
- **Removed:** the v3 mirror, the book, the floor plan and their images (mirror, mask, swatch ring, team photo).

**Photos** (Unsplash Licence, `images.unsplash.com`, cropped to 4:3 at 480/860 px; the room photo is 21:9):
- balayage `photo-1522337360788-8b13dee7a37e`
- root `photo-1595476108010-b4d1f102b1b1`
- gloss `photo-1634449571010-02389ed0f9b0`
- cut `photo-1580618672591-eb180b1a973f`
- short `photo-1599351431202-1e0f0137899a`
- updo `photo-1626954079979-ec4f7b05e032`
- gel `photo-1632345031435-8727f6897d53`
- nailart `photo-1604654894610-df63bc536371`
- pedicure `photo-1519415510236-718bdfcd89c8`
- facial `photo-1616394584738-fc6e612e71b9`
- brows `photo-1487412947147-5cebf100ffc2`
- room `photo-1633681926022-84c23e8cb2d6`

Photographer names are not recorded (unsplash.com is behind a bot check from this environment).

**Verified (Chromium, 2026-12-02), all 38 checks passed:**
- Balayage plus gel leaves at 1:00 pm and saves 50 min; balayage, cut, pedicure and gel leaves at 2:00 pm and saves 1 h 45 min.
- The manicure is placed during the colour and the facial outside it.
- No colour means no overlap and no patch-test box.
- The first-colour 48 h rule works, and regular clients can book the next day.
- A late start is blocked.
- Form errors, the confirmation (with the patch-test date) and reset all work.
- The mobile sheet opens.
- Keyboard: skip link, and Enter adds a service.
- No overflow from 320 to 1440 px; no external requests or console errors.
- **Performance** (throttled): LCP 0.8 s on a 390 px phone and 1.0 s at 1440 px, CLS 0.

**Not checked:** Safari, screen readers, real devices. No independent review.

**Open item:** the planner assumes the beauty room is free. A real build would read both rooms' diaries from the salon's booking app.
