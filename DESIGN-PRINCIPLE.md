# One Studio — Website Design Principles

Standardize quality, not appearance. Create an authored experience for each business, not a reskinned template. Originality must improve recognition, relevance or the customer experience.

## Identity and composition
Match the design ambition to the business's actual positioning, scale, pricing, personality and customers. Elevate its presentation without misrepresenting it. Professional quality does not require luxury aesthetics, elaborate branding or visual complexity. Prioritize authenticity, relevance and customer confidence over artistic spectacle.

Express a specific idea rooted in the business, audience, offering and place. Let it influence architecture, copy, imagery, typography and interactions. Respect existing branding. A palette, typeface or illustration style alone is not an identity. Let positioning and the customer's main task determine the visual language, not the studio's previous output. Establish a distinctive compositional idea that is evident in real content, not just a mood board.

Give the first screen a clear visual point of view and an immediate understanding of the offer. Design the relationship between image, text, whitespace, scale and action as one composition. Carry that idea through the rest of the site with purposeful changes of rhythm and density. Avoid interchangeable hero layouts, repeated card grids and decorative motifs unless they genuinely serve the concept or usability. Familiar conventions are welcome where they help customers. The personality of the site can emerge through type, imagery, graphic systems, spatial organization, interaction or content structure; no single device is a studio signature.

## Right-sized for local businesses
Our customers are local, owner-run businesses that take bookings. Every site, sample or real, must be professional, modern and carefully thought through, and must feel like that business: never a generic template, never a showpiece. The owner should look at it and think "that's us, and I could afford it."
- Starter scope: Home, Profile and Book, with one clear primary action on every screen. Anything beyond that (a custom booking flow, a price builder) is a labelled add-on, not part of the sample's main experience.
- Restraint: no video backgrounds, heavy animation, pop-ups or scroll effects built to impress. One distinctive, business-specific touch is enough.
- Not a template: if another company's name could be swapped in and nothing would feel wrong, the design is not finished.
- Portfolio samples are made-up businesses named "One ___" (One Pet, One Salon, and so on), labelled as samples, kept to the same scope a real client would get.
- Original work: never rename a sample or reuse another client's layout as client work. Treat any old site as a reference, not a template. Use only verified facts, mark anything unconfirmed MISSING, and use the client's photos and logo only with permission.

## Layout System 1.0 and the four layers (One OS section 11)
Eight structural starting points, not templates: 01 Immersive (full-bleed media), 02 Split (contrasting panels), 03 Editorial (asymmetric columns), 04 Modular (card grid), 05 Minimal (generous whitespace), 06 Gallery (image-led), 07 Directory (filterable listings), 08 Narrative (story-led sections). Choose or combine them for the client's goals, audience, content and brand, not industry alone.

Design each project's four layers separately: architecture (composition), identity (the client's type, colours and visual language), content (verified messaging, permitted images) and experience (navigation, booking, interactions, motion). Features such as booking or menus don't depend on the layout and never expand the package scope.

Record the chosen architecture and why in the brief or preview notes. Before the founder's review, record in the preview note how the site differs from its category sample and from every earlier client site in at least two of the four layers, and confirm no headline, paragraph or photo is reused.

## What wins bookings (One OS section 11)
- Booking first: a clear Book button on every phone screen, linking straight to the client's booking app. Call and directions one tap away.
- Real reviews: the client's best Google reviews near the top, next to the Book button, with reviewer name, star rating, total review count and a link to the listing. Real reviews only, with the client's okay; never edit, combine or invent one.
- Real photos: the client's own work, team and space (for groomers, before-and-after photos).
- Services and prices: every service with its price (or "from" price) and duration.
- Practical details: area or address, hours, parking, phone and common policies.
- Trust: years in business, training, the owner's story if they want it, awards and local mentions, only as the client supplies them.
- Found on Google: name, address and phone match the Google Business Profile exactly; pages use the words customers search for.
- Proof: cookie-free Cloudflare Web Analytics and a count of Book button clicks, for case studies.

## Art direction and craft
- Typography: select expressive, appropriate type and establish intentional hierarchy, line breaks, spacing, alignment and readable text. Judge the actual typeset composition, not just font names.
- Imagery: choose a coherent visual language and subject, framing, lighting, texture and crops that communicate the offering. For sensory products, establish desirability through convincing product imagery or an equally compelling intentional artistic treatment. Basic symbolic drawings are not substitutes for rich product imagery. Illustration-led identities are welcome when the illustration itself demonstrates professional craft.
- Brand expression: carry specific details, material qualities and a human voice throughout the experience. Avoid filler copy, invented credentials, claims or testimonials. Motion should support hierarchy, storytelling or feedback.
- Responsive fidelity: preserve the signature visual relationships on every screen. Recompose deliberately when necessary; do not merely stack desktop blocks or reduce a rich design to generic components.

## Customer experience and engineering
Make essential information and primary actions easy to discover, understand and complete. Support touch, keyboard and readable zoom. Use semantic HTML, maintainable CSS, lightweight JavaScript and minimal dependencies. Target WCAG 2.2 AA, reduced motion, privacy, security, SEO fundamentals and efficient assets. Forms that collect personal information need a privacy notice (Alberta PIPA for Alberta clients; PIPEDA otherwise); card payments happen only on the booking or payment provider's own page. Label fictional businesses and simulated interactions; do not collect real personal data in demos.

## Acceptance
Cross-project identity check: Bench Rest, Towel & Tail and Fieldline Architecture revealed a recurring editorial formula: oversized serif headlines, earthy neutrals, warm cinematic photography, rectangular image blocks, thin rules, uppercase labels and similar section rhythms. These are observations, not prohibited design elements. Compare the proposed and rendered experience with recent work when accessible, disregarding logos, business names and color changes. If the remaining typography, composition, image treatment and rhythm still feel interchangeable, identify what the business uniquely needs and change the underlying organizing idea. Retain shared conventions when they genuinely improve the customer journey; do not force novelty for its own sake.

Judge the rendered experience against the developed design and relevant professional work. Would a prospective customer understand the offer, find it appealing, remember the brand and know what to do next? Would the composition still be distinctive without its logo and colors? Is the imagery convincing at its actual size? Does the mobile version retain the identity? Identify concrete visible deficiencies, not numerical design scores, and state what each costs the business.

A material failure in identity, composition, asset quality, implementation fidelity or the primary customer journey prevents a commercial-ready claim. Functional simulations are acceptable for clearly labeled fictional demos. For a real client, a primary action that depends on an outside service (booking, payment, forms, email) counts only when a real test succeeds through that service; otherwise the work is a prototype and the gap is named. Prefer connecting an existing service to building a backend. Technical success does not establish artistic quality; aesthetic polish does not establish commercial effectiveness.

Verify representative widths (320, 390, 768, 1024 and 1440 px as appropriate), Chromium/WebKit where available, keyboard access, zoom, contrast, overflow, errors and functionality. Where measurable, target LCP ≤ 2.5 s, CLS ≤ 0.1 and INP ≤ 200 ms. The independent QA gate (`scripts/qa_gate.py --mode independent`, thresholds in `ops/brand-facts.json`) must pass before the founder sees a preview: Lighthouse mobile Performance 90+, Accessibility 95+ with zero colour-contrast failures, Best practices 95+, CLS 0.1 or less, images 300 KB or less, html-validate clean, no price that isn't in 01, and text overlap with any sample 0.5 or less. Scripts are necessary, not sufficient. Deliver runnable source, assets and launch guidance; distinguish verified results from unavailable checks. Permanent test files are not required.
