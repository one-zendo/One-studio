# Steady Strength — BRIEF (public, non-sensitive)

One Studio portfolio sample 06. **Made-up business.** No client information. Replaces Northgrade Industrial (removed 2026-12-01: large commercial contractors are not One Studio's customers).

## Brief
The founder chose a solo personal trainer to represent one-person local businesses. Built at **Starter scale** (CA$189 package): three pages and a "Book a free call" button linked to the trainer's booking app.

## Business as defined
- **Name:** Steady Strength with Jo, a one-to-one strength coach in a private studio on 4 Street SW, Mission, Calgary. No street number. Phone 403-555-0178 (555 sample range).
- **Name check:** a web search on 2026-12-01 found no Calgary business called "Steady Strength". This is not a trademark search.
- **Coach:** Jo is made up. No certifications are claimed.
- **Audience and main task:** nervous beginners, people over 40 and people returning after a break. They want to know what the first session involves and what it costs, then book a free call.
- **Prices (illustrative, GST included):** single session $85, 10-pack $790, free 20-minute intro call. Public Calgary sources seen in December 2026 put one-to-one sessions at roughly $65–125.

## Directions considered
1. **A — "Training card" (chosen).** A coach's clipboard on the first screen lists the whole first session (chat, movement check, workout with sets × reps, plan). Bold condensed type, ruled paper, a lime highlighter. It answers "what will actually happen?" and works without photos.
2. **B — "Calm coach" (rejected).** Soft colours and a large portrait. It needs a real photo of the coach, which wasn't available, and looked close to the salon sample.

## Pages
`index.html` (home), `coaching.html` (coaching & prices), `start.html` (start here). "Book" buttons open a dialog explaining that a real site opens the trainer's booking app.

## Client edit spots
`<!-- EDIT: … -->` markers: announcement (home and start), hours, phone, email, address, prices (home cards and price table).

## Asset provenance
- **Type:** Big Shoulders, Instrument Sans and Instrument Serif, SIL Open Font Licence (`fonts/OFL.txt`), subset to Latin and self-hosted as WOFF.
- **Images:** none. Logo mark, favicon and the training card are original SVG and CSS. A real client would add their own photos.

## Verification (2026-12-01, Chromium via Playwright)
Rendered at 1440 px and 390 px: no console errors, no horizontal scrolling. Booking dialog opens, closes and returns focus. No independent review has happened.
