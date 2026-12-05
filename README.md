# One Studio

Static portfolio site for One Studio ("Your ideas. Beautifully online.").

Pages: `index.html` (home), `work.html` (portfolio), `services.html` (Starter website and One Studio Care), `about.html`, `contact.html`, `privacy.html`.

Category samples (made-up "One ___" businesses that take bookings, labelled on every page). Each is one page in three styles with a switch; `#style` at the end of the link opens a style, and the first style listed is the default:

| Folder | Business | Styles |
| --- | --- | --- |
| `work/one-pet/` | Dog grooming | Playful (from Spruce), Warm, Calm |
| `work/one-salon/` | Hair salon | Soft, Bold, Fresh |
| `work/one-fit/` | Personal training | Coach, Studio, Steady |
| `work/one-beauty/` | Nails, lashes and brows | Swatch, Lounge, Bar |
| `work/one-clean/` | Home cleaning | Checklist, Sunny, Trusted |
| `work/one-detail/` | Car detailing | Garage, Showroom, Mobile |
| `work/one-frame/` | Photography and video | Gallery, Film, Local |

Shared sample files live in `work/shared/`: `os.css` and `os.js` (sample notice, portfolio link, style switch, phone dock and pretend booking), `fonts.css` and `fonts/` (all type, SIL Open Font Licence). Each category folder has its own `index.html`, `style.css` (each style scoped to `#s-<style>`), `favicon.svg` and `img/`. One Pet keeps its older structure: its business details live in `details.js`.

Samples are never renamed for a prospect. A personalized preview is its own original design built from the prospect's business and brand (see AGENTS.md).

Unlisted (online, not linked from Home or Work): `work/spruce/` (now One Pet's Playful style), `work/zendo-grooming/` (forwards to One Pet), and the earlier samples and case studies `work/sorrel-hair/`, `work/steady-strength/`, `work/first-batch-bakery/`, `work/chinook-joinery/`, `work/northbound-coffee/`, `work/northgrade-industrial/` with `work/*.html`. Their prices are out of date.

Older samples use stock images under the Unsplash Licence and list their sources in their BRIEF.md files. One Beauty, One Detail, One Fit and parts of One Clean and One Frame use stock images under the Pexels Licence. Each sample folder’s PHOTOS.md records the source, photographer and licence for photos added in this pass.

Preview locally: run `python3 -m http.server 8000` in this folder and open http://localhost:8000/. No build step.

Client handover: `HANDOVER.md` is the template guide each client gets for updating their own hours, prices and contact details.

QA: run `python3 scripts/qa.py .` before committing (and `--launch SITE_DIR` before a client site goes live). The QA bot runs on every pull request and on main. Hosting is Cloudflare only: the `one-studio` Worker (see `wrangler.jsonc`) deploys each merge to main at https://onestudiopage.ca. GitHub Pages is no longer used. Cloudflare doesn't wait for the QA bot, so only merge pull requests whose QA check has passed.
