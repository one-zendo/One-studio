# Spruce Dog Grooming — BRIEF

One Studio portfolio showcase #1. **Fictional business.** Preview only; publication or commercial use requires founder approval.

## Brief
A professional website for a small, independent neighbourhood dog-grooming salon in Calgary, with branding, photography and appointment booking. It should match the business's real scale and put customer convenience, trust and professional execution ahead of extravagant aesthetics.

## Roles and review status
- **Creative lead, builder and self-critic:** Claude (session of 2026-12-01).
- **ChatGPT was not available in this session.** Claude filled every role, so **there has been no independent cross-model review yet.** The screenshots in `review/` are prepared for ChatGPT to act as the independent critic. Next lead rotation: ChatGPT.

## Business as defined
- **Name:** Spruce Dog Grooming, called "Spruce" for short. "Spruce" means *to spruce up*, and spruce trees line Calgary's river parks. Name check (web search, 2026-12-01): no "Spruce Dog" groomer found in Calgary. "Bath & Tidy" already exists in Calgary, so "Tidy"-based names were rejected. This is not a trademark search.
- **Place:** Bridgeland, Calgary, near Bridgeland/Memorial CTrain station. The street address is deliberately vague and labelled fictional. The phone number is in the reserved 555-01xx range.
- **Scale:** one groomer and one bather, about six dogs a day, Tue–Sat. One dog on the table at a time, no heated cage dryers, quiet 8 am slot for nervous or senior dogs.
- **Prices (CAD, illustrative):** full groom $75 / $90 / $110 / $135+ by size; bath & tidy $60 / $70 / $85 / $105+; puppy first groom $45; nail trim $18. Doodle or poodle coat +$15. These follow publicly listed Calgary ranges: full grooms of roughly $70+ for small dogs and $90–150+ for large ones (Dogster Canada price tables; Calgary listings on threebestrated.ca and PAWS Dog Daycare).
- **Audience:** Calgary dog owners within a short drive or walk. Their main tasks are to see the price for *their* dog's size, trust that the dog will be handled kindly, and book quickly on a phone.

## Directions explored (rendered studies, 1440 px and 390 px)
1. **A — "The finished wall" (chosen).** Groomers photograph each finished dog against a painted wall. The page borrows those exact backdrop colours, so each dog seems to sit inside the layout. The hero schnauzer's yellow (#ffd737, sampled from the photo) is the page's own background. Type is Bricolage Grotesque, a characterful grotesque, with Figtree for text. The idea leads with the result owners pay for.
2. **B — "The intake card" (rejected).** A booking-first utility layout: a grid-paper background, a monospaced intake card in the first screen, a forest-green header and process photography.
   - **Why it lost:** it read as a form tool rather than a neighbourhood shop. It showed the process but not the result that makes people book. Its grid-paper and mono-label look was the less memorable of the two.
   - **What A kept from it:** an up-front price estimate showing duration and pick-up time, prices grouped by size, and the plain "text when ready" promise.
- **Fix found in the study:** A's first panel colour didn't match the photo's wall, which broke the illusion. Production samples every section colour from its photo, and the hero photo's edges are masked into the background.
- **Cross-project check against the editorial formula** (oversized serif headlines, earthy neutrals, cinematic warm photography, thin rules, uppercase labels): A uses none of these. Its display face is a sans, its colours are saturated and photo-derived, and its photography is flat, bright studio light. There are no uppercase eyebrows. The rhythm alternates full-bleed colour bands.

## Page architecture
Demo disclosure bar → sticky header (phone, Book) → yellow hero with the computed **next opening** → "Fresh off the table" wall (five finished looks, staggered like a pinned photo wall) → prices with a size picker → "What happens after you hand over the leash" (four steps and a nervous-dog note) → four-step booking (dog, service, time, details) with a live summary, validation, confirmation and an `.ics` calendar file → find us, hours and FAQ → footer with demo disclosure and credits. On mobile, a floating Call / Book bar appears only when neither the hero's own button nor the booking form is on screen.

## Asset provenance
- **Photography:** Unsplash (`images.unsplash.com`), used under the Unsplash Licence (free commercial use, no attribution required). Files were downloaded at 2400 px, inspected, then cropped and exported to WebP in `img/`. Source IDs:
  - schnauzer `photo-1625316708582-7c38734be31d`
  - teddy `photo-1629740067905-bd3f515aa739`
  - afghan `photo-1588269845464-8993565cac3a`
  - shihtzu-red `photo-1608096299210-db7e38487075`
  - samoyed `photo-1596492784531-6e6eb5ea9993`
  - shihtzu-bow `photo-1527526029430-319f10814151`
  - bath `photo-1516734212186-a967f81ad0d7`
  - towel `photo-1611173622933-91942d394b04`
  - bundle `photo-1520087619250-584c0cbd35e8`
  - park `photo-1534361960057-19889db9621e`
- **Provenance gap:** unsplash.com pages are behind a bot check from this environment, so photographer names were not recorded. The licence does not require credit, but provenance is incomplete. Verify each ID on unsplash.com and add names before any publication. Also confirm that none of the images is an Unsplash+ (non-free) image. All were served from the free `images.unsplash.com` host.
- **Disclosure:** the site says the photos are illustrative stock, not dogs groomed by this salon. For a real client, the concept is designed to run on the client's own phone photos against a painted wall.
- **Type:** Bricolage Grotesque and Figtree, from Google Fonts under the SIL Open Font Licence. Self-hosted latin subsets are in `fonts/`.
- **Favicon:** an original vector (spruce silhouette).

## Verification (2026-12-01, Chromium via Playwright)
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
1. **No independent critique yet.** ChatGPT should review `review/*.jpg` and the live page.
2. **Prototype booking.** It is a simulation for a fictional business. For a real client, connect an existing scheduler (for example the salon's grooming software or Square Appointments) and pass a real test booking before calling it commercial-ready.
3. **Photo provenance:** photographer names are not recorded (see above).
4. **Photo set coherence:** the stock portraits come from different shoots, so backdrop textures and lighting vary slightly. A real client's single painted wall would fix this.
5. **Brand mark:** the brand is a wordmark only. No logo system was developed beyond the favicon, which was judged proportionate to a one-location shop.
6. **Desktop hero spacing:** there is generous empty space above the headline at 1440 × 900. This is a subjective choice and was left as is.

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

## Run locally
From the repository root, run `python3 -m http.server 8000` and open http://localhost:8000/projects/spruce-dog-grooming/. Opening `index.html` directly from disk also works.


## Independent review — ChatGPT
Reviewed the supplied desktop first-screen capture and source. Strong distinct yellow/green identity, clear service description and prominent booking action; no visual redesign needed. Clarified simulated booking and sample contact labels, escaped calendar text and specified Calgary time zone. JavaScript syntax check passed. Fresh browser rendering was blocked by environment policy; original review captures and reported tests are not independent verification. Photo provenance and font license notices still need verification before commercial publication.
