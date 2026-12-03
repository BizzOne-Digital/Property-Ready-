import { photos } from "./site";

// Practical, general guidance written for the journal. No customer stories or business claims beyond supplied facts.

export type Article = {
  slug: string;
  title: string;
  /** Browser/search title (max 60 chars); the on-page H1 uses `title`. */
  seoTitle: string;
  excerpt: string;
  date: string;
  readMinutes: number;
  category: string;
  image: string;
  imageAlt: string;
  serviceSlug: string;
  body: { heading?: string; paragraphs?: string[]; list?: string[] }[];
};

export const articles: Article[] = [
  {
    slug: "move-out-cleaning-checklist-mississauga",
    title: "The Move-Out Cleaning Checklist: Preparing a Property for Its Next Occupants",
    seoTitle: "Move-Out Cleaning Checklist (Mississauga Guide)",
    excerpt: "Whether you are a tenant handing back keys or a homeowner preparing for closing day, these are the areas that deserve attention before you leave.",
    date: "2026-11-04",
    readMinutes: 5,
    category: "Move-In / Move-Out",
    image: photos.livingBright,
    imageAlt: "Empty, freshly cleaned room ready for move-in",
    serviceSlug: "move-in-move-out-cleaning",
    body: [
      { paragraphs: ["An empty home shows everything. Without furniture and belongings to draw the eye, dust lines on baseboards, marks on floors and residue inside cabinets become the first things the next occupant notices. A thorough move-out clean helps the property feel ready, cared for and welcoming from the moment the door opens."] },
      { heading: "Start with the kitchen", paragraphs: ["Kitchens collect the most build-up over time. Work from top to bottom so dust and crumbs fall onto surfaces you have not yet cleaned."], list: ["Wipe the inside and outside of cabinets and drawers", "Clean countertops, backsplash and sink fixtures", "Degrease the range hood and stovetop", "Clean appliances inside and out where requested, including the oven and refrigerator", "Finish with the floor, paying attention to edges and corners"] },
      { heading: "Bathrooms deserve extra time", list: ["Descale taps, shower heads and glass", "Scrub tubs, showers, tile and grout lines", "Clean the toilet thoroughly, including the base and behind it", "Wipe mirrors, vanities and the inside of cabinets", "Empty and wipe out any storage"] },
      { heading: "Details that make the difference", paragraphs: ["Baseboards, door frames, light switches and window sills are easy to overlook and are often what separates a quick tidy from a property that genuinely feels ready. Leave floors until last so the rest of the home stays clean behind you."] },
      { heading: "Give yourself time", paragraphs: ["Move-out week is busy. Booking a professional clean for the day after your belongings leave lets you focus on the move itself, and gives the property the unhurried attention it needs. If you are in Mississauga, Brampton, Oakville or Etobicoke, our team can prepare a quote based on the size and condition of your property."] },
    ],
  },
  {
    slug: "airbnb-turnover-cleaning-guide",
    title: "Airbnb Turnovers: What Guests Notice in the First Five Minutes",
    seoTitle: "Airbnb Turnover Cleaning: What Guests Notice First",
    excerpt: "Short-term rental guests form an impression almost immediately. A consistent turnover routine protects that first impression, stay after stay.",
    date: "2026-11-04",
    readMinutes: 4,
    category: "Airbnb Turnovers",
    image: photos.bedroom,
    imageAlt: "Freshly made bed with crisp white linens",
    serviceSlug: "airbnb-short-term-rental-cleaning",
    body: [
      { paragraphs: ["Guests arriving at a short-term rental are looking for reassurance that the space has been prepared just for them. The bed, the bathroom and the kitchen are usually where that judgement is made."] },
      { heading: "The bed sets the tone", paragraphs: ["Fresh linens, made neatly and consistently, are the clearest signal that a property has been turned over properly. Keep a spare set of linens on site so the bed can always be changed, even on back-to-back bookings."] },
      { heading: "A turnover routine", list: ["Change bed linens and make beds", "Clean the kitchen and bathroom", "Dust surfaces and vacuum", "Mop hard floors", "Remove garbage", "Reset the space for the next guest"] },
      { heading: "Consistency over perfection", paragraphs: ["The most important quality of a turnover is that it is the same every time. A documented routine means every guest walks into the same well-prepared space, regardless of who cleaned it or how tight the window between bookings was."] },
    ],
  },
  {
    slug: "regular-cleaning-vs-deep-cleaning",
    title: "Regular Cleaning or Deep Cleaning? How to Choose What Your Home Needs",
    seoTitle: "Regular Cleaning vs Deep Cleaning: Which Do You Need?",
    excerpt: "Both keep a home feeling fresh, but they are designed for different jobs. Here is how to tell which one your space needs right now.",
    date: "2026-11-04",
    readMinutes: 4,
    category: "Residential Care",
    image: photos.bathroomStone,
    imageAlt: "Deep-cleaned tiled shower",
    serviceSlug: "deep-cleaning",
    body: [
      { paragraphs: ["Regular cleaning and deep cleaning are often spoken about as if they were the same thing at different intensities. In practice, they are designed for different situations."] },
      { heading: "Regular cleaning maintains", paragraphs: ["Regular residential cleaning keeps a home comfortable week to week: kitchens and bathrooms cleaned, surfaces dusted, floors vacuumed and mopped, bedrooms refreshed. It works best when a home is already in good condition and the goal is to keep it that way."] },
      { heading: "Deep cleaning restores", paragraphs: ["Deep cleaning targets built-up dirt, grime and the areas that need additional attention: detailed kitchen and bathroom work, scrubbing surfaces, baseboards, appliances upon request and detailed floor cleaning."], list: ["Before starting a regular cleaning routine", "After renovations or a busy season", "Before hosting, selling or listing a property", "When a space simply has not had attention in a while"] },
      { heading: "A sensible approach", paragraphs: ["Many homeowners start with a single deep clean and then move to regular visits to maintain the result. If you are unsure which is right for you, describe your space in our quote form and we will recommend an approach."] },
    ],
  },
];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
