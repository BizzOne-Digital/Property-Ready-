// Developer-controlled business facts and core copy. Only real, supplied information lives here.

export const business = {
  name: "Property Ready Seal Co.",
  shortName: "PRS",
  city: "Mississauga",
  region: "Ontario",
  regionCode: "ON",
  country: "CA",
  email: "propertyreadyseal@gmail.com",
  phoneDisplay: "289-628-8342",
  phoneHref: "tel:+12896288342",
  phoneE164: "+1-289-628-8342",
  whatsapp: "https://wa.me/message/SSIKZFVZRU45N1",
  bookingForm: "https://forms.gle/zWzXRR8pGKzC1y9z6",
  bookingEmbed: "https://docs.google.com/forms/d/e/1FAIpQLSceHAU-IFW2TwM6raDZYF5yTmLEEzQoFCRgqVBUepBydmZFfw/viewform?embedded=true",
  mapEmbed: "https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1sMississauga,+Ontario!6i11",
  socialHandle: "propertyreadysealco",
  // Hidden until the business supplies a verified profile URL.
  socialUrl: process.env.NEXT_PUBLIC_SOCIAL_URL || "",
  areas: ["Mississauga", "Brampton", "Oakville", "Etobicoke"],
} as const;

// Public site address, set once in APP_URL and used everywhere: canonical tags, sitemap, robots.txt,
// schema, Open Graph and origin checks. Falls back to the live domain (never localhost) if unset.
export const siteUrl = (process.env.APP_URL || "https://www.propertyreadyseal.ca").replace(/\/$/, "");

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerNav = [
  { href: "/about", label: "About Us" },
  { href: "/team", label: "Our Team" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/blogs", label: "Journal" },
  { href: "/faq", label: "FAQ" },
  { href: "/booking", label: "Book a Cleaning" },
] as const;

// The business's own photographs (public/images). All portrait phone photos, mostly 1200x1600.
const img = (n: string) => `/images/${n}.jpeg`;

export const logo = img("logo");

export const photos = {
  hero: img("211"), // bright kitchen with island
  heroDetail: img("23"), // team member in navy uniform
  kitchen: img("15"), // marble countertop and sink
  kitchenWhite: img("12"), // kitchen with tiled floor
  bathroomStone: img("20"), // tiled walk-in shower
  bathroomBright: img("16"), // corner soaking tub
  bathroomGlass: img("14"), // glass shower enclosure
  living: img("5"), // clean kitchen, residential
  livingWarm: img("29"), // styled bedroom
  livingBright: img("13"), // empty room, ready for occupants
  bedroom: img("30"), // freshly made bed
  office: img("11"), // staircase and common area
  officeCorridor: img("3"), // staircase
  carpet: img("9"), // empty room floor
  gloves: img("17"), // mopping a bathroom floor
  exterior: img("21"), // double vanity
  stair: img("29"), // bedroom for the closing banner
  vanity: img("7"),
  fridge: img("10"),
  powderRoom: img("19"), // bright powder-room sink and mirror
} as const;

/**
 * Genuine before/after pairs from the business (public/before-after), shown in the drag-to-compare
 * slider until gallery entries are published in the admin.
 * Note: files 2 and 3 were saved the other way round (b = clean, a = dirty), so they are swapped here.
 */
const ba = (f: string) => `/before-after/${f}.jpeg`;
export const beforeAfterPairs = [
  { id: "ba-1", caption: "Corner soaking tub: stains, residue and hair removed", serviceSlug: "deep-cleaning", beforeImage: ba("b1"), afterImage: ba("a1"), videoUrl: "" },
  { id: "ba-2", caption: "Bathroom vanity, sink and toilet restored", serviceSlug: "residential-cleaning", beforeImage: ba("a2"), afterImage: ba("b2"), videoUrl: "" },
  { id: "ba-3", caption: "Refrigerator shelves and drawers cleaned inside", serviceSlug: "move-in-move-out-cleaning", beforeImage: ba("a3"), afterImage: ba("b3"), videoUrl: "" },
  { id: "ba-4", caption: "Kitchen cleared, counters and floors cleaned", serviceSlug: "move-in-move-out-cleaning", beforeImage: ba("b4"), afterImage: ba("a4"), videoUrl: "" },
];

export const cleaningTypes = [
  "Move-In Cleaning",
  "Move-Out Cleaning",
  "Airbnb Turnover Cleaning",
  "Residential Cleaning",
  "Deep Cleaning",
  "Commercial & Office Cleaning",
  "Carpet Cleaning & Shampooing",
  "Other",
] as const;
export type CleaningType = (typeof cleaningTypes)[number];

/**
 * Starting prices supplied by the business, hidden per its instruction that no fixed or starting
 * prices are displayed. Set to true only after the owner confirms; Pricing then shows "From $X".
 */
export const SHOW_STARTING_PRICES = false;
export const startingPrices: Record<string, number> = {
  "move-in-move-out-cleaning": 180,
  "airbnb-short-term-rental-cleaning": 100,
  "residential-cleaning": 120,
  "deep-cleaning": 250,
  "commercial-office-cleaning": 150,
  // Carpet cleaning: no starting price supplied.
};

export type ServiceContent = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  inclusions: string[];
  image: string;
  imageAlt: string;
  quoteType: CleaningType;
};

export const services: ServiceContent[] = [
  {
    slug: "move-in-move-out-cleaning",
    title: "Move-In & Move-Out Cleaning",
    category: "Move-In / Move-Out",
    summary:
      "Professional cleaning services for homes, apartments, condos and other properties being prepared for new occupants or homeowners.",
    inclusions: ["Detailed kitchen and bathroom cleaning", "Dusting", "Baseboards", "Floors", "Appliances upon request", "General property cleaning"],
    image: photos.livingBright,
    imageAlt: "Empty, freshly cleaned room with wood-look flooring, ready for new occupants",
    quoteType: "Move-In Cleaning",
  },
  {
    slug: "airbnb-short-term-rental-cleaning",
    title: "Airbnb & Short-Term Rental Cleaning",
    category: "Airbnb Turnovers",
    summary: "Professional turnover cleaning to prepare rental properties for incoming guests.",
    inclusions: ["Changing bed linens", "Making beds", "Kitchen and bathroom cleaning", "Dusting", "Vacuuming", "Mopping", "Garbage removal", "Preparing the property for the next guest"],
    image: photos.bedroom,
    imageAlt: "Freshly made bed with crisp white linens and pillows",
    quoteType: "Airbnb Turnover Cleaning",
  },
  {
    slug: "residential-cleaning",
    title: "Residential Cleaning",
    category: "Residential Care",
    summary: "Regular home cleaning services designed to maintain a clean and comfortable living environment.",
    inclusions: ["Kitchen cleaning", "Bathroom cleaning", "Dusting", "Vacuuming", "Mopping", "Bedroom cleaning", "General household maintenance"],
    image: photos.living,
    imageAlt: "Clean residential kitchen with stainless steel appliances and tiled floor",
    quoteType: "Residential Cleaning",
  },
  {
    slug: "deep-cleaning",
    title: "Deep Cleaning",
    category: "Deep Cleaning",
    summary: "Detailed cleaning services targeting built-up dirt, grime and areas that require additional attention.",
    inclusions: ["Detailed kitchen and bathroom cleaning", "Scrubbing surfaces", "Baseboards", "Appliance cleaning upon request", "Detailed floor cleaning"],
    image: photos.bathroomStone,
    imageAlt: "Deep-cleaned tiled walk-in shower with glass panel",
    quoteType: "Deep Cleaning",
  },
  {
    slug: "commercial-office-cleaning",
    title: "Commercial & Office Cleaning",
    category: "Commercial Spaces",
    summary: "Professional cleaning solutions for offices, workplaces and commercial properties.",
    inclusions: ["Workstation cleaning", "Washroom cleaning", "Kitchen and breakroom cleaning", "Dusting", "Garbage removal", "Vacuuming", "Mopping", "Common-area maintenance"],
    image: photos.office,
    imageAlt: "Cleaned staircase and common area with polished wood steps",
    quoteType: "Commercial & Office Cleaning",
  },
  {
    slug: "carpet-cleaning-shampooing",
    title: "Carpet Cleaning & Shampooing",
    category: "Carpet Cleaning",
    summary:
      "Professional carpet shampooing services to help remove dirt, stains and built-up debris. Our goal is to refresh carpets and improve the overall cleanliness and appearance of your space.",
    inclusions: ["Carpet shampooing", "Help removing dirt and stains", "Lifting built-up debris", "Refreshing carpet appearance"],
    image: photos.carpet,
    imageAlt: "Freshly cleaned room floor after a carpet and floor clean",
    quoteType: "Carpet Cleaning & Shampooing",
  },
];

export const serviceSlugs = services.map((s) => s.slug);

export const defaultFaqs = [
  { question: "How do I receive a cleaning quote?", answer: "Complete the free quote form on this website with your property location, the type of cleaning you need and your preferred date. You can also call 289-628-8342, send us a WhatsApp message or email propertyreadyseal@gmail.com. We will follow up with a quote tailored to your space." },
  { question: "Which areas do you serve?", answer: "We are based in Mississauga, Ontario, and serve Mississauga, Brampton, Oakville, Etobicoke and the surrounding Greater Toronto Area. If you are unsure whether we cover your location, just ask." },
  { question: "Do you offer move-in and move-out cleaning?", answer: "Yes. We prepare homes, apartments, condos and other properties for new occupants or homeowners, including detailed kitchen and bathroom cleaning, dusting, baseboards, floors, appliances upon request and general property cleaning." },
  { question: "Can I request Airbnb turnover cleaning?", answer: "Yes. Our turnover cleaning prepares short-term rental properties for incoming guests, including changing bed linens, making beds, kitchen and bathroom cleaning, dusting, vacuuming, mopping and garbage removal." },
  { question: "Do you provide commercial cleaning?", answer: "Yes. We clean offices, workplaces and commercial properties, including workstations, washrooms, kitchens and breakrooms, and common areas." },
  { question: "Do you offer deep cleaning?", answer: "Yes. Deep cleaning targets built-up dirt, grime and areas that need additional attention, with detailed kitchen and bathroom cleaning, surface scrubbing, baseboards, appliance cleaning upon request and detailed floor cleaning." },
  { question: "How is pricing determined?", answer: "Every quote is tailored. Pricing depends on the size of the property, its current condition, the type of cleaning and your specific requirements." },
  { question: "How can I book a cleaning?", answer: "Request a free quote through our form, use our online booking form, or contact us directly by phone, WhatsApp or email." },
];

// Every non-service, non-gallery image on the site. Keys and layout are developer-fixed; the admin replaces
// the photo ("Website Images"), and removing an upload restores the default below.
type Slot = { group: string; label: string; fallback: string; alt: string };
const slot = (group: string, label: string, fallback: string, alt: string): Slot => ({ group, label, fallback, alt });

export const siteImageSlots = {
  "home.hero": slot("Homepage", "Hero background", photos.hero, "Bright, freshly cleaned kitchen with a quartz island and stainless appliances"),
  "home.intro": slot("Homepage", "Company introduction", photos.kitchen, "Gleaming dark marble countertop and sink after cleaning"),
  "home.cta": slot("Homepage", "Closing banner", photos.stair, "Styled bedroom prepared and cleaned for guests"),
  "about.hero": slot("About", "Hero background", photos.exterior, "Clean double vanity with polished sinks"),
  "about.main": slot("About", "Main image", photos.livingWarm, "Bedroom with freshly made bed and decorative pillows"),
  "about.secondary": slot("About", "Inset image", photos.gloves, "Bathroom floor being mopped during a clean"),
  // Key kept from its old homepage spot so any image already uploaded in the admin carries over.
  "home.heroDetail": slot("About", "Team photo", photos.heroDetail, "Property Ready Seal Co. team member in a navy uniform"),
  "about.cta": slot("About", "Closing banner", photos.bathroomBright, "Clean corner soaking tub with tiled surround"),
  "services.hero": slot("Services", "Hero background", photos.kitchenWhite, "Clean kitchen with tiled floor and polished counters"),
  "pricing.hero": slot("Pricing", "Hero background", photos.bathroomBright, "Clean corner soaking tub with tiled surround"),
  "contact.hero": slot("Contact", "Hero background", photos.living, "Clean residential kitchen with stainless steel appliances"),
  "booking.hero": slot("Booking", "Hero background", photos.powderRoom, "Bright, freshly cleaned powder room with a polished sink and mirror"),
  "faq.hero": slot("FAQ", "Hero background", photos.bathroomGlass, "Spotless glass shower enclosure"),
  "testimonials.hero": slot("Testimonials", "Hero background", photos.vanity, "Clean bathroom vanity and fixtures"),
  "testimonials.cta": slot("Testimonials", "Closing banner", photos.livingWarm, "Bedroom with freshly made bed and decorative pillows"),
  "team.hero": slot("Our Team", "Hero background", photos.officeCorridor, "Cleaned staircase with polished wood steps"),
  "team.portrait": slot("Our Team", "Team member photo", photos.heroDetail, "Property Ready Seal Co. team member in a navy uniform"),
  "team.secondary": slot("Our Team", "Team at work", photos.gloves, "Team member mopping a bathroom floor"),
  "team.cta": slot("Our Team", "Closing banner", photos.living, "Clean residential kitchen"),
  "blogs.hero": slot("Journal", "Hero background", photos.fridge, "Clean, empty refrigerator after a move-out clean"),
  "article.move-out-cleaning-checklist-mississauga": slot("Journal", "Article: Move-out checklist", photos.livingBright, "Empty, freshly cleaned room ready for move-in"),
  "article.airbnb-turnover-cleaning-guide": slot("Journal", "Article: Airbnb turnovers", photos.bedroom, "Freshly made bed with crisp white linens"),
  "article.regular-cleaning-vs-deep-cleaning": slot("Journal", "Article: Regular vs deep cleaning", photos.bathroomStone, "Deep-cleaned tiled shower"),
  "legal.hero": slot("Legal pages", "Privacy & Terms hero", photos.kitchenWhite, "Clean kitchen"),
} as const satisfies Record<string, Slot>;
export type SiteImageKey = keyof typeof siteImageSlots;
export const siteImageKeys = Object.keys(siteImageSlots) as SiteImageKey[];
