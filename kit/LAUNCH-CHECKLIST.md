# Launch checklist

Run before the founder approves launch. Every box must be ticked, or the gap named in the handover.

## Content
- [ ] `python3 check.py SITE_FOLDER` shows 0 failures and 0 warnings
- [ ] No `{{` placeholders left anywhere (search all files)
- [ ] Business name, address, phone, email, hours and prices match the brief exactly, on the page and in the search details block
- [ ] Every price and claim came from the client; nothing invented
- [ ] Spelling checked; the client's own words kept where they asked

## Booking and contact
- [ ] Every Book now button opens the client's booking page, and says "Request a booking" if the app sends requests the owner confirms
- [ ] A test booking was made and the owner received it, then it was cancelled
- [ ] Phone link dials, email link opens, directions open the right place
- [ ] Contact form (if any) delivers to the owner's inbox and shows the thanks page

## Look and use
- [ ] Checked on a phone (390px), a tablet (768px) and a desktop (1280px+)
- [ ] The design matches the chosen concept, not the plain kit
- [ ] Logo is sharp on phone and desktop; favicon shows in the browser tab
- [ ] Text contrast at least 4.5:1, including buttons and the announcement bar
- [ ] Every image has a description (alt text); decorative images are marked empty
- [ ] Whole page works with the keyboard; focus is visible
- [ ] Images compressed; the page loads quickly on a phone connection

## Launch
- [ ] Site live on the client's own hosting, at their domain, with HTTPS
- [ ] `noindex` line removed from `index.html`
- [ ] Web Analytics turned on and recording a visit
- [ ] Share preview (link pasted in a message) shows the right title and image
- [ ] Privacy page matches what the site actually uses
- [ ] Filled-in handover guide sent to the client
- [ ] One test edit made with the guide's prompt; `check.py --edit` confirmed only the EDIT spot changed; then undone
- [ ] Site is in a client-owned GitHub repository, and a dated zip is in the private workspace
- [ ] Founder approved the screenshots before launch
