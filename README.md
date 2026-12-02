# One Studio

Static portfolio site for One Studio ("Your ideas. Beautifully online.").

Pages: `index.html` (home), `work.html` (portfolio), `work/first-batch.html`, `work/chinook.html`, `work/northbound.html`, `work/northgrade.html`, `work/sorrel.html`, `work/steady.html` (case studies), `services.html`, `about.html`, `contact.html`, `privacy.html`.

Demos (made-up local businesses, labelled on every page): `work/one-pet/`, `work/first-batch-bakery/`, `work/chinook-joinery/`, `work/northbound-coffee/`, `work/northgrade-industrial/`, `work/sorrel-hair/` and `work/steady-strength/` (One Pet, Sorrel and Steady Strength are built at CA$149 Starter scale with a booking-app button).

Category samples: `work/one-pet/` is the dog grooming sample, one page in three styles (Warm, Calm, Playful) with a switch. Every business detail for all three styles lives in `work/one-pet/details.js`; a personalized preview is a copy of the folder with only that file changed. `#warm`, `#calm` or `#playful` at the end of the link opens a style.

Unlisted: `work/spruce/` and `work/spruce.html` stay online but are no longer linked from Home or Work (Spruce is now One Pet's Playful style). `work/zendo-grooming/` forwards to One Pet.

Preview locally: run `python3 -m http.server 8000` in this folder and open http://localhost:8000/. No build step. Fonts are self-hosted under the SIL Open Font Licence; each demo keeps its fonts in its own `fonts/` folder.

Client handover: `HANDOVER.md` is the template guide each client gets for updating their own hours, prices and contact details.

QA: run `python3 scripts/qa.py .` before committing (and `--launch SITE_DIR` before a client site goes live). The QA bot runs on every pull request and blocks the deploy if it finds errors.
