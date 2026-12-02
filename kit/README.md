# One Studio client kit

The shared base for every client site. It holds the technical quality rules, never a look: each client's design is built on top from the chosen concept.

## What's in it

| File | What it does |
| --- | --- |
| `index.html` | One-page site: announcement, hero, services and prices, about, visit (address, hours, directions), contact, footer. Book now in the header, hero and prices. Optional booking embed, gallery and contact form are commented out. Search details (`application/ld+json`) and share tags included. |
| `privacy.html` | Short privacy page. Keep only the paragraphs that match what the site uses. |
| `thanks.html` | Page shown after the contact form is sent. |
| `css/base.css` | Layout, accessibility, 48px touch targets, focus states, reduced motion. Same for every client. |
| `css/theme.css` | The client's colours, fonts and corner radius. Different for every client. |

No JavaScript and no build step. Facts (hours, prices, contact, address, announcement) sit in `<!-- EDIT -->` spots so clients can change them with the handover guide.

## Building a client site

1. Copy `kit/` into a new folder or repository named after the client.
2. Fill every `{{PLACEHOLDER}}` from the Client Project Brief. Search for `{{` before launch: none may remain.
3. Set `css/theme.css` from the chosen concept and the client's brand. Rebuild the hero and section styling so the site looks like that concept, not like the kit.
4. Add the client's logo as `img/logo.svg` (recreated if needed), `img/favicon.svg`, `img/hero.jpg` and `img/share.jpg` (1200×630).
5. Uncomment only the extras the client paid for: booking embed, gallery, contact form.
6. Fill in a copy of `../HANDOVER.md` for the client.
7. Run `LAUNCH-CHECKLIST.md`.

## Hosting and launch (client-owned)

The client owns every account. One Studio is invited in, never given passwords.

1. **Hosting:** the client creates a free Cloudflare account and invites One Studio. Create a Cloudflare Pages project and upload the site folder (or connect a GitHub repository the client owns).
2. **Domain:** add the client's domain under the Pages project's Custom domains and follow the DNS steps shown. If the client has no domain, they buy one themselves.
3. **Analytics:** in the Pages project, turn on Web Analytics. No code needed, no cookies. Not on Cloudflare? Paste the Web Analytics snippet where `index.html` says to.
4. **Contact form (if bought):** create a free Web3Forms access key with the owner's email address, then paste it into the form. The free plan allows 250 messages a month.
5. **Booking:** paste the client's public booking link into every `{{BOOKING_URL}}`. Use the app's embed code only if it offers one.
6. Delete the `noindex` line in `index.html` when the site goes live.

## What Care reports each month

Visitors and top pages from Cloudflare Web Analytics, bookings from the client's booking app, and what was changed. Web Analytics does not count button taps, so booking numbers come from the booking app.
