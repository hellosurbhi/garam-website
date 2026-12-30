/**
 * Site-wide copy and content strings.
 * All user-facing text should live here or in other data/ files,
 * never hardcoded in components.
 */

export const SITE = {
  name: "Garam Masala Dating",
  tagline: "America's #1 Live Desi Comedy Dating Show",
  heroEyebrow: "America's #1 Live Desi Comedy Dating Show",
  description:
    "Garam Masala Dating is America's #1 live desi comedy dating show where South Asian singles go on a blind date in front of a packed house. Our hosts Surbhi and Wyatt guide the chaos with stand-up, crowd work and genuine matchmaking instincts. Every show ends with a singles mixer where the audience gets to continue the experiment.",
  shortDescription:
    "America's #1 live desi comedy dating show. Real singles. Real dates. 250-person audience. Live at City Winery NYC in Manhattan.",
  footerTagline: "America's #1 live desi comedy dating show.",
  footerHosts: "Hosted by Surbhi & Wyatt.",
  hosts: "Surbhi & Wyatt",
  ogImageAlt: "Garam Masala Dating: America's #1 live desi comedy dating show",
} as const;

export const STATS = [
  { num: "40+", label: "Shows" },
  { num: "2K+", label: "Audience" },
  { num: "100%", label: "One Night Stand Rate" },
  { num: "13", label: "Couples Matched" },
  { num: "10M+", label: "Views" },
] as const;

export interface Testimonial {
  quote: string;
  author: string;
  location: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I came alone expecting a chill Friday night out. I left with someone's number and a story I've now told forty times.",
    author: "Priya, 27",
    location: "New York City",
  },
  {
    quote:
      "Surbhi and Wyatt are genuinely unhinged in the best way. Laughed until I cried. Best live comedy show in NYC right now.",
    author: "Dev, 31",
    location: "Chicago",
  },
  {
    quote:
      "Best date night we've had in years, and we're already dating. The energy in that room was something else entirely.",
    author: "Ava & Rohan",
    location: "Audience, NYC",
  },
];

export interface FaqItem {
  q: string;
  short: string;
  long: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    q: "What is Garam Masala Dating?",
    short:
      "Garam Masala Dating is America's #1 live desi comedy dating show. A 90-minute live event where two real singles go on a first date on stage in front of a live audience, hosted by comedians Surbhi and Wyatt.",
    long: "The show combines stand-up comedy, live matchmaking, and audience participation. Two strangers meet for the first time on stage. They go through a date full of questions, games, and genuine moments with a packed house watching. At the end, the audience votes on whether they should get a second date. Then we throw a singles mixer in the same venue so the audience can continue the magic themselves. It\u2019s part comedy show, part reality TV, part social experiment, and entirely unforgettable.",
  },
  {
    q: "How do I get on stage as a dater?",
    short:
      'Apply through our <a href="/apply">casting form</a> and we\u2019ll reach out if you\u2019re selected. You can also <a href="/tickets">buy a ticket</a> and steal your way on stage from the audience. We pull brave souls up at every show.',
    long: "We receive hundreds of applications per season and review every one. We look for people who are genuinely single, comfortable with being the center of attention, and up for an unpredictable night. If you\u2019re not selected in advance, don\u2019t worry. At every show, Surbhi asks the audience for volunteers. Some of our most memorable moments have come from people who decided to raise their hand on the night.",
  },
  {
    q: "Is the show only for South Asian / desi people?",
    short:
      "Absolutely not. Everyone is welcome. The show has a desi cultural flavor, but love and comedy are universal. We\u2019ve matched people of every background.",
    long: "Our audience is beautifully mixed. While the show draws heavily from New York\u2019s South Asian diaspora, roughly 40% of our audience at every show is non-desi. Our daters have been from India, Pakistan, Sri Lanka, Bangladesh, the US, the UK, and beyond. If you think love and chaos are interesting regardless of your background, you belong here.",
  },
  {
    q: "Do I have to participate if I buy a ticket?",
    short:
      "Not at all. Most of our audience comes to watch, drink, and laugh. Participation is entirely voluntary. No one gets pulled up without agreeing.",
    long: "Audience voting is the only thing everyone does, and that\u2019s just raising your hand. Beyond that, nothing is required. About 95% of attendees watch from their seats the whole evening. The other 5% raise their hands when Surbhi asks for volunteers, and from there it\u2019s their choice entirely.",
  },
  {
    q: "How long is the show and what happens after?",
    short:
      "The show runs approximately 90 minutes, followed by a free singles mixer at the same venue where the show took place.",
    long: "Doors open 30 minutes before showtime. The main show is 90 minutes of live comedy and dating. After the final curtain, we transition into a singles mixer. Same space, music comes on, and the energy from the show carries everyone forward. The mixer runs for about an hour and is included with your ticket. It\u2019s where a surprising number of actual connections happen.",
  },
];

export const MARQUEE_ITEMS = [
  "America's #1 Live Desi Comedy Dating Show",
  "40+ Sold-Out Shows",
  "10M+ Views on Social",
  "13 Couples Matched",
  "250-Person Live Audience",
  "Free Singles Mixer After Every Show",
];

/** Page-level content strings that aren't tied to a data model. */
/** Words for the inline email field. Signups are emailed from a separate tool. */
export const EMAIL_SIGNUP = {
  placeholder: "Your email",
  cityPlaceholder: "Your city",
  button: "Keep Me Posted",
  success: "You're on the list! We'll email you show news and discount codes.",
  error: "Something went wrong. Please try again.",
  linksHeading: "None of these dates work?",
  linksBody: "Leave your email and we'll tell you about new shows.",
  cityHeading: "Tell me when {city} has a date",
  cityBody: "Leave your email and we'll send you the link when tickets open.",
} as const;

/** The one ask each article block makes. {city} and {date} come from events.ts. */
export const ARTICLE_ASKS = {
  ticketHeading: "We're coming to {city}",
  ticketBody: "{date}. Real singles and real blind dates, live on stage.",
  ticketButton: "Get Tickets",
  stickyLabel: "{city}, {date}: Get Tickets",
  soonHeading: "Tell me when {city} goes on sale",
  soonBody: "Leave your email and we'll write when tickets open.",
  cityHeading: "Want a show in your city?",
  cityBody: "Leave your email and city so we know where to go next.",
  emailHeading: "Show news and discount codes",
  emailBody: "New dates and discounts, in your inbox.",
  findHeading: "See the show live",
  findBody: "Check the dates and pick your city.",
  findButton: "Find a Show Near You",
  clipLabel: "Play a clip from the show",
  clipTitle: "Garam Masala Dating show highlight",
} as const;

/** Buying a seat and going on stage are different asks: say which is which. */
export const HERO_CTAS = {
  tickets: "Buy Tickets",
  apply: "Apply to Be on Stage",
} as const;

export const PAGES = {
  home: {
    description:
      "Garam Masala Dating is America's #1 live desi comedy dating show. Watch real South Asian singles go on blind dates live on stage in front of 250 people in NYC. Hosted by comedians Surbhi & Wyatt. Tickets available now.",
  },
  tickets: {
    waitlistLoading: "Loading waitlist cities…",
    waitlistEmpty: "Want a show near you? Request your city below.",
    soonBadge: "Tickets soon",
    pastHeading: "Past shows",
    buyLabel: "Grab My Spot",
    soldOutLabel: "Sold Out",
    intro:
      "Two real singles. One blind date on stage. 250 people watching. Pick your show below.",
  },
  links: {
    subtitle: "NYC's hottest desi comedy dating show 🌶️",
    notifyCta: "Notify Me",
    onSale: "On sale",
    episodesDescription: "Watch the show on YouTube",
    followHeading: "Follow the show",
  },
  thankYou: {
    eyebrow: "You're in",
    heading: "See you at the show!",
    subheading:
      "Your ticket is confirmed. Check your email for the details and we'll see you there.",
    contestantHeading: "Want to be on stage?",
    contestantBody:
      "We cast contestants from the audience all the time. Apply now and we might just put you on a blind date in front of 250 people.",
    contestantCta: "Apply to Be a Contestant!",
    shareHeading: "Tell a friend",
    shareBody:
      "The more the merrier. Share the show and bring someone who needs a night out.",
    shareCta: "Share the Show",
    emailHeading: "Stay in the loop",
    emailBody:
      "New shows drop fast and sell out faster. Get on the list and you'll hear first.",
    emailCta: "Join the List!",
    backCta: "See All Shows",
  },
} as const;

export const APPLY_PAGE = {
  title: "Apply to Be on Garam Masala Dating",
  subtitle: "America's #1 live desi comedy dating show 🌶️",
  introText:
    "Garam Masala is a dating show where sparks fly, secrets slip, and matches are made. We're casting bold, funny, attractive personalities who are down to flirt, overshare, and maybe fall in love… or at least cause chaos. Whether you're straight, queer, unsure, or just here for the plot, we want personality!",
  requirements: [
    "18+",
    "Comfortable on camera",
    "Single (for the night 👀)",
  ] as readonly string[],
  noConsentWarning: (isNomination: boolean, friendName?: string): string => {
    if (!isNomination) {
      return "Selecting No means you will not be considered. You must be okay going viral to apply.";
    }
    const subject = friendName ?? "your friend";
    return `Selecting No means ${subject} will not be considered. Being okay with going viral is required for ${subject} to apply.`;
  },
  selectivityNote:
    "We receive 2,000+ applications and cast a handful per show. If you were not selected, please do not take it personally. The best way to get on stage is to come to a show as a Stealer. That is how most of our main contestants are found. It is your real audition. Use code STEALER for 20% off (only valid for Garam Masala produced events).",
  contactAccuracyNote: (isNomination: boolean, friendName?: string): string => {
    if (!isNomination) {
      return "Real email, real phone, real Instagram. No burner accounts, no fake info. If we cannot reach you, you will not hear from us for next steps.";
    }
    const subject = friendName ?? "your friend";
    return `Real email, real phone, real Instagram, all ${subject}'s. No burner accounts, no fake info. If we cannot reach ${subject}, they will not hear from us for next steps.`;
  },
  marketingConsentQuestion: (
    isNomination: boolean,
    friendName?: string,
  ): string =>
    isNomination
      ? `I grant Garam Masala Dating permission to use ${friendName ? `${friendName}'s` : "my friend's"} responses and casting submissions for marketing purposes.`
      : "I grant Garam Masala Dating permission to use any of these responses and casting submissions for marketing purposes.",
  nominationConsentLabel: (friendName?: string): string =>
    `I am submitting this on behalf of ${friendName ?? "someone I know"}, with their permission. They will not be shocked to hear from us.`,
  nominationContactNote: (friendName?: string): string =>
    `All contact info below is ${friendName ? `${friendName}'s` : "your friend's"}, not yours. Double-check every detail. If we cannot reach them, they will never hear from us.`,
  fieldErrors: {
    required: "Required",
    underage: "Must be 18 or older",
    photoRequired: "A photo is required",
    marketingUnanswered: "Please select Yes or No.",
    marketingDeclined: (isNomination: boolean, friendName?: string): string =>
      isNomination
        ? `${friendName ?? "Your friend"} must select Yes to apply.`
        : "You must select Yes to apply.",
    nominationConsent: (friendName?: string): string =>
      friendName
        ? `Please confirm you have permission to nominate ${friendName}`
        : "Please confirm you have permission to nominate this person",
    termsAgreed: "You must agree to the Terms & Conditions",
  },
  headingSelf: "Applying for yourself",
  headingNomination: "Nominating a friend",
  photosFailedTitle: "One thing: your photos did not come through",
  photosFailedNote:
    "Your application is safely with us, but the photo upload failed on your connection. DM your photos to @garammasaladating on Instagram and we will attach them for you.",
  submitFailed: (detail: string): string =>
    `We could not finish sending your application (${detail}). Your answers are still on this page and we have kept what you typed. Tap Submit again, or DM us @garammasaladating on Instagram and we will sort it out.`,
  photoStatusSaving: (count: number): string =>
    `Saving ${count} ${count === 1 ? "photo" : "photos"}...`,
  photoStatusSaved: "All photos saved",
  photoRemovalFailed:
    "A photo you removed could not be taken off your application. Check your connection and try again.",
  photoStatusRetrying: (count: number): string =>
    `${count} ${count === 1 ? "photo is" : "photos are"} still retrying. You can keep going, we will try again when you submit.`,
  photoGuidanceHeading: "Photos: up to 10",
  photoGuidanceIntro: "We need to be able to tell what you look like. Include:",
  photoGuidanceItems: [
    "A close-up of your face (no sunglasses, no heavy filters)",
    "A full-body shot",
    "A recent single shot (no group photos, we cannot tell who you are)",
    "A few candid singles that show your vibe",
  ] as readonly string[],
  photoGuidanceFooter:
    "Group shots, blurry pictures, and heavy filters get skipped.",
} as const;

export const submissionDisclaimer =
  "By submitting, you agree to be contacted by the Garam Masala Dating team.";

export const COOKIE_CONSENT = {
  message: "We use cookies for analytics and marketing.",
  privacyLabel: "Privacy Policy",
  reject: "Reject All",
  manage: "Manage",
  manageAriaLabel: "Manage cookie preferences",
  accept: "Accept All",
} as const;

export const EVENTS = {
  notifyCta: "Notify Me",
  onSale: "Tickets on sale",
  presaleHeading: "Tickets go on sale soon",
  showName: "Garam Masala Comedy Dating Show",
  ticketCta: "Grab My Spot",
  soldOutCta: "Sold Out",
  soldOutTagline: "Sold out",
  onSaleTagline: "On sale now",
  waitlistDatedTagline: "Tickets coming soon",
  waitlistUndatedTagline: "Dates to be announced",
  stickyCta: "Get Tickets",
  showLabel: "Show",
  getTicketsCta: "Get tickets",
} as const;

export const EVENT_TAGLINES = {
  almostSoldOut: "Almost sold out",
  cycle: [
    "Only a few seats left",
    "Selling fast",
    "Limited seats left",
    "Seats going quick",
    "Don't miss this one",
    "Get in before it's gone",
    "Grab your spot",
    "Book now, thank us later",
    "Reserve your spot",
    "Tickets on sale now",
    "Your seat is waiting",
    "Book early, save your seat",
  ],
} as const;

export const EXPERIENCE_STEPS = [
  {
    title: "Arrive & Settle In",
    text: "Doors open 30 minutes early. Grab a drink, find your seat, and settle into the energy. The venue is intimate with 250 seats, come early to grab one with the best view.",
  },
  {
    title: "The Main Event",
    text: "Two real singles meet for the first time on stage. Surbhi and Wyatt guide the date with stand-up, games, and crowd work. The audience drives the chaos.",
  },
  {
    title: "The Decision",
    text: "At the end of the date, the audience votes. Then the daters decide: second date or not? The room erupts either way.",
  },
  {
    title: "Singles Mixer",
    text: "After the show, the venue transforms into a singles mixer. Same room, live DJ, and the energy from the show carries everyone forward. Included with your ticket.",
  },
];

export interface AgendaSlot {
  label: string;
  /** Which event field this offset is measured against. */
  anchor: "start" | "end";
  /** Minutes from the anchor time; negative is earlier. */
  offsetMinutes: number;
}

/**
 * Run-of-show agenda for the per-event landing page. Offsets are computed
 * against each event's actual startTime/endTime so the displayed clock times
 * are always correct, even though the copy here is shared across every show.
 */
export const SHOW_AGENDA: AgendaSlot[] = [
  { label: "Doors open", anchor: "start", offsetMinutes: -30 },
  { label: "Show begins", anchor: "start", offsetMinutes: 0 },
  { label: "Audience votes", anchor: "end", offsetMinutes: -15 },
  { label: "Singles mixer begins", anchor: "end", offsetMinutes: 0 },
  { label: "Mixer wraps", anchor: "end", offsetMinutes: 60 },
];

/**
 * Section copy for the per-event landing page (src/pages/events/[slug].astro).
 * No faqHeading here: the page mounts <HomeFAQ /> as-is (same accordion
 * component the homepage uses) rather than rebuilding the FAQ interaction,
 * so its own "Everything You Need to Know" heading applies instead.
 */
export const EVENT_PAGE = {
  eyebrow: "Live Comedy Dating Show",
  overviewHeading: "About This Show",
  whatToExpectHeading: "What to Expect",
  lineupHeading: "On Stage",
  locationHeading: "Location",
  getDirectionsCta: "Get Directions",
  agendaHeading: "Run of Show",
  socialProofHeading: "What People Are Saying",
  bottomCtaHeading: "Ready to Grab Your Spot?",
  /** Unique per-event meta description, built from the event's own description copy. */
  metaDescription: (eventDescription: string): string =>
    eventDescription.length <= 155
      ? eventDescription
      : `${eventDescription.slice(0, 152).trimEnd()}...`,
} as const;

export const JOURNAL_CTA_SOCIAL = {
  intro:
    "Garam Masala Dating is a live comedy dating show on a national and international tour. Real singles. Real blind dates. Real chaos on stage.",
  youtubeLabel: "Watch Full Episodes on YouTube",
  instagramLabel: "Follow on Instagram",
  ariaLabel: "Watch the show",
} as const;

export const JOURNAL_CTA_TICKETS = {
  introPre: "We tour nationally and internationally. Find out if we're ",
  introPerformingText: "performing near you",
  introMid: ", or ",
  introApplyText: "apply to get on stage",
  introPost: " yourself!",
  ticketsLabel: "Catch Us Live",
  applyLabel: "Apply to Be a Contestant",
} as const;

/**
 * City links grid at the bottom of journal articles. Cities with tickets on
 * sale are derived from events.ts at build time; curated per-article cities
 * without a live show render as waitlist links.
 */
export const JOURNAL_CITY_LINKS = {
  heading: "Find a show near you",
  ticketsLabel: "Tickets and dates",
  waitlistLabel: "Waitlist",
  ariaLabel: "City show pages",
} as const;

/**
 * Notify popup and city page signup. {city}, {date}, {venue} are replaced at
 * render time. "announced" = show booked, no ticket link yet.
 */
export const NOTIFY_MODAL = {
  default: {
    title: "Get Notified",
    subtitle: "We'll email you when tickets drop for",
    button: "Notify Me",
    success: "You're on the list! Check your email when tickets drop.",
    textSuccess: "You're on the list! We'll text you when tickets drop.",
  },
  announced: {
    title: "Next {city} show: {date}",
    subtitle:
      "Tickets aren't out yet. Leave your email and we'll send you the link.",
    button: "Send Me the Link",
    success: "You're on the list! We'll email you the link.",
    textSuccess: "You're on the list! We'll text you the link.",
  },
  presaleBefore: "Tickets go on sale",
  presaleAfter: "We'll email you the moment they drop.",
  sending: "Sending...",
} as const;

export const NO_LINK_CTA = {
  card: "Get the Link",
  eventButton: "Send Me the Ticket Link",
  eventNote: "Tickets aren't out yet.",
} as const;

/**
 * Follow links under the video on city pages with nothing on sale.
 */
export const CITY_FOLLOW = {
  youtubeLabel: "Watch Full Episodes on YouTube",
  instagramLabel: "Follow on Instagram",
} as const;

/**
 * Words for the one signup box on a city page, by what the city has booked.
 * {city} and {date} are replaced at render time.
 */
export const CITY_BOX = {
  announced: {
    heading: "Next {city} show: {date}",
    body: "Tickets aren't on sale yet. Leave your email and we'll send you the link when they are.",
    button: "Email Me the Link",
    done: "Got it. We'll email you the {city} ticket link.",
  },
  noDate: {
    heading: "Want the show in {city}?",
    body: "Leave your email and we'll tell you as soon as {city} has a date.",
    button: "Keep Me Posted",
    done: "Got it. We'll email you when {city} has a date.",
  },
  onSale: {
    heading: "Can't make {date}?",
    headingSeveral: "Can't make these dates?",
    body: "Leave your email and we'll tell you about the next {city} show.",
    button: "Keep Me Posted",
    done: "You're on the list.",
  },
  presale: {
    heading: "Want the {city} ticket link?",
    body: "Leave your email and we'll send it when tickets go on sale.",
    button: "Email Me the Link",
    done: "Got it. We'll email you the {city} ticket link.",
  },
  soldOut: {
    heading: "Sold out. Want the next one?",
    body: "Leave your email and we'll tell you about the next {city} show.",
    button: "Keep Me Posted",
    done: "You're on the list.",
  },
} as const;

/** The email then phone steps inside the city signup box. */
export const CITY_NOTIFY = {
  emailPlaceholder: "Your email",
  phoneBody: "Want a text too? Add your number.",
  phonePlaceholder: "(555) 123-4567",
  phoneLabel: "Phone number",
  phoneButton: "Text Me",
  skip: "No thanks",
  emailError: "Something went wrong. Please try again.",
  emailInvalid: "Please enter a valid email address.",
  phoneInvalid: "Please enter a valid phone number.",
  phoneError: "Something went wrong. Please try again or skip.",
} as const;

export const CITY_PAGE = {
  ticketsLabel: "Buy tickets",
  nextShow: "Next {city} show",
  nextShows: "Next {city} shows",
  onSaleLine: "Tickets go on sale {when}",
  notOnSale: "Tickets aren't on sale yet.",
  endTicket: "Get Tickets for {date}",
  faqHeading: "Questions About {city} Shows",
  journalHeading: "From the Journal",
  moreCitiesHeading: "More cities",
} as const;

/** Heading above the visible FAQ section on journal articles. */
export const JOURNAL_FAQ_HEADING = "Common questions";

/** Labels for the visible review verdict box on app review journal posts. */
export const VERDICT_BOX = {
  eyebrow: "The Verdict",
  outOfLabel: "out of 5",
  prosLabel: "What works",
  consLabel: "What holds it back",
} as const;

export const AUTHOR_BIO = {
  surbhi:
    "Co-creator and host of Garam Masala Dating, America's #1 live desi comedy dating show. Stand-up comedian. Accidentally matched three couples and counting.",
} as const;
