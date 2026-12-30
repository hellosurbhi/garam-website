/**
 * All content for the /sponsorship brand partnerships page.
 * Never hardcode any of this in the component.
 *
 * WHY no prices: the owner took package prices off the site (2026-12). Rates
 * are quoted by email, so do not add them back here, in the page or in llms.
 */

import { SOCIAL_URLS } from "@/data/socials";

const CONTACT_EMAIL = SOCIAL_URLS.email.replace("mailto:", "");

export const SPONSORSHIP_COPY = {
  contactEmail: CONTACT_EMAIL,
  emailLabel: "Email us:",
  heroHeadline: "Reach NYC's Most Engaged South Asian Audience",
  heroSub:
    "250 people in a room every show. 70%+ South Asian professionals, 22 to 40, high income. 10M+ social views. They're not scrolling past your brand. They're watching a live show.",
  demoBlurb:
    "South Asian, desi diaspora, and culturally engaged non-South Asian guests in NYC metro. They share the clips, tag the brands, and come back for the next one.",
  ctaHeadline: "Ready to be in the room?",
  ctaBody:
    "Email us with your brand, goal and budget. We'll respond within 48 hours.",
} as const;

export interface SponsorTier {
  name: string;
  tagline: string;
  perks: string[];
  highlight?: boolean;
}

export const SPONSOR_TIERS: SponsorTier[] = [
  {
    name: "Presenting Sponsor",
    tagline: "Your brand owns the night.",
    highlight: true,
    perks: [
      "Logo on all show collateral: stage, screens, slides, print",
      "60 second live host mention from stage",
      "Product placement or sampling during the show",
      "Full social package: pre-show, behind-the-scenes, post-show recap",
      "10 tickets + VIP seating",
      "Category exclusivity. No competing brand at the same show.",
    ],
  },
  {
    name: "Gold Sponsor",
    tagline: "Strong presence without the full commitment.",
    perks: [
      "Logo on digital show collateral and event page",
      "30 second live host mention from stage",
      "4 tickets + VIP seating",
      "Post-show social media feature",
    ],
  },
  {
    name: "Silver Sponsor",
    tagline: "Real visibility at an accessible entry point.",
    perks: [
      "Logo on digital collateral and event page",
      "Brand name mentioned from stage",
      "2 tickets to the show",
    ],
  },
  {
    name: "In-Kind Sponsor",
    tagline: "Your product in the audience's hands.",
    perks: [
      "Instagram story thanking your brand",
      "Thank you mention from the hosts on stage",
    ],
  },
];

export interface MediaKitStat {
  num: string;
  label: string;
  sub: string;
}

export const MEDIA_KIT_STATS: MediaKitStat[] = [
  {
    num: "250",
    label: "Live audience per show",
    sub: "Sold out. Every night.",
  },
  {
    num: "10M+",
    label: "Social media views",
    sub: "TikTok, Instagram, YouTube",
  },
  {
    num: "70%+",
    label: "South Asian professionals",
    sub: "22 to 40, NYC, high income",
  },
  {
    num: "40+",
    label: "Shows produced",
    sub: "Manhattan home base, touring nationally",
  },
];

export interface TargetCategory {
  category: string;
  brands: string;
  why: string;
}

export const TARGET_CATEGORIES: TargetCategory[] = [
  {
    category: "Dating Apps",
    brands: "Dil Mil, Hinge, Bumble",
    why: "Our audience is there because they're interested in dating. Your app is one tap away.",
  },
  {
    category: "Spirits & Beverage",
    brands: "Hennessy, Grey Goose, Johnnie Walker",
    why: "Drinks are flowing. Your brand is literally in their hand during the show.",
  },
  {
    category: "South Asian Food & Beverage",
    brands: "Chai brands, South Asian restaurants, specialty grocery",
    why: "The exact demo that buys artisanal chai and orders from South Asian restaurants.",
  },
  {
    category: "Beauty & Wellness",
    brands: "Glossier, Fenty Beauty, South Asian beauty brands",
    why: "Dating show audience thinking about how they look. Gift bag samples convert.",
  },
  {
    category: "Entertainment & Streaming",
    brands: "Netflix South Asian content, Peacock, Hulu",
    why: "One mention from stage and your show is in their queue.",
  },
  {
    category: "Financial Services",
    brands: "Banks, credit cards, fintech",
    why: "High income, 22 to 40, urban professionals. All in one room.",
  },
];

export interface SponsorFaq {
  q: string;
  a: string;
}

export const SPONSORSHIP_FAQS: SponsorFaq[] = [
  {
    q: "Who is in the audience?",
    a: "More than 70% are South Asian professionals aged 22 to 40 in the NYC metro, working in tech, finance, consulting, medicine and law, and they're very active on social media. The other 30% came for the comedy and keep coming back.",
  },
  {
    q: "Can I sponsor more than one show?",
    a: `Yes, and there are discounts for sponsoring several. Email ${CONTACT_EMAIL} and we'll put together a season proposal.`,
  },
  {
    q: "What does category exclusivity mean?",
    a: "One brand per category per show. If you're a dating app, you're the only dating app in the room that night.",
  },
  {
    q: "What social media content do sponsors get?",
    a: "It depends on the tier. Presenting sponsors get the full package across Instagram, TikTok and YouTube, Gold gets a feature after the show and Silver gets a mention. Organic reach usually runs 100K to 500K or more per show.",
  },
  {
    q: "How do I get started?",
    a: `Email ${CONTACT_EMAIL} with your brand, your goal and your budget. We reply within 48 hours.`,
  },
];
