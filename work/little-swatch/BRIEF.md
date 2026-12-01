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
