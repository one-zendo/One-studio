/* One Pet — the business details shown in all three styles (Playful, Warm, Calm).

   To make a personalized preview for a groomer, copy this folder and change ONLY this file.
   Use the prospect's verified facts (their own website, Google listing or social pages).
   Never invent anything: write MISSING where a fact can't be confirmed, and use
   reviews only with the business's okay, word for word, with the name as shown on Google.
   Set "sample" to false and fill "notice" for the prospect (see the example below it).
   Photos stay One Studio's licensed sample photos until the client sends their own. */

window.DETAILS = {
  sample: true,

  // Shown in the grey strip above the site.
  notice: "One Pet is a made-up business. Prices and reviews are examples, and the Book buttons are pretend.",
  // Personalized preview example:
  // notice: "A website idea for Hair of the Dog by One Studio. It's a preview, not a finished site.",

  name: "One Pet",
  kind: "Dog grooming",
  area: "Northwest Calgary",
  address: "123 Sample Street NW, Calgary, AB",
  directions: "Free parking out front. Five minutes from the Crowfoot CTrain station.",
  mapLink: "https://www.openstreetmap.org/search?query=Northwest%20Calgary",
  phone: "403-555-0142",

  // The client's own booking page (MoeGo, Gingr, Time To Pet, Square Appointments…).
  // Leave empty in samples: the Book buttons then explain what they would do.
  bookingUrl: "",

  // One short, current note. Delete the text to hide it.
  announcement: "Now booking December holiday grooms.",

  // One or two sentences about the business, used in every style.
  intro: "Baths, haircuts and nail trims by appointment, with one groomer and one dog on the table at a time.",

  // Each style's main headline. Short, true to the business.
  headlines: {
    warm: "Good grooming, just down the street.",
    calm: "Quiet, careful grooming, one dog at a time.",
    playful: "Muddy in. Fluffy out."
  },

  // Three things that make this groomer different (from their own words).
  promises: [
    { title: "One dog at a time", text: "Your dog is the only one on the table, and never waits in a wall of crates." },
    { title: "No cage dryers", text: "Hand and stand dryers only, with breaks whenever your dog needs one." },
    { title: "A text when they're ready", text: "We message you a photo as soon as your dog is done." }
  ],

  // Every service with its price (or "from" price) and roughly how long it takes.
  services: [
    { name: "Full groom", text: "Bath, blow-dry, haircut in your chosen style, nails, ears and a sanitary tidy.", price: "from $75", time: "about 2 hr" },
    { name: "Bath & tidy", text: "Bath, blow-dry, brush-out, nails, ears, and a trim of the face and feet.", price: "from $60", time: "about 1 hr 15 min" },
    { name: "Deshed bath", text: "For double coats. We blow out the undercoat and never shave it.", price: "from $85", time: "about 1 hr 30 min" },
    { name: "Puppy's first groom", text: "Under six months. A short bath, a nail trim and a gentle hello to the dryer.", price: "$45", time: "about 45 min" },
    { name: "Nail trim", text: "Quick and calm. Walk-ins welcome on Saturday mornings.", price: "$18", time: "about 15 min" }
  ],
  priceNote: "Prices depend on your dog's size and coat. We confirm the price at drop-off, before we start.",

  // Real Google reviews only, word for word, with the client's okay.
  reviews: [
    { text: "Our nervous rescue came home calm, fluffy and very proud of himself.", name: "Maya R." },
    { text: "Patient, kind and thorough. You can tell they really love dogs.", name: "Daniel K." },
    { text: "Booking took a minute and the cut was exactly what we asked for.", name: "Priya S." }
  ],
  rating: "5.0",
  reviewCount: "48",
  reviewLabel: "Sample reviews",          // for a real client: "Google reviews"
  reviewsLink: "",                        // link to the client's Google listing

  hours: [
    ["Tuesday – Friday", "9 am – 5 pm"],
    ["Saturday", "9 am – 4 pm"],
    ["Sunday & Monday", "Closed"]
  ],

  // The questions customers ask most.
  policies: [
    { q: "What vaccines does my dog need?", a: "An up-to-date rabies vaccination. Please bring proof on your first visit." },
    { q: "What if I need to cancel?", a: "Text or call at least 24 hours ahead and there's no charge." },
    { q: "My dog is nervous. Can you help?", a: "Yes. Ask for the first slot of the day, when it's quietest. We take breaks, and if a groom is too stressful we stop and call you." }
  ]
};
