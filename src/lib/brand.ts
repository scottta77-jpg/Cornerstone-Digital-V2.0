export interface SocialProfile {
  name: "Instagram" | "LinkedIn" | "Facebook" | "TikTok";
  href: string;
}

export interface HomepageFaq {
  q: string;
  a: string;
}

export const BRAND = {
  name: "Cornerstone Digital",
  shortName: "Cornerstone",
  url: "https://cornerstonedg.com",
  lang: "en-GB",
  locale: "en_GB",
  email: "hello@cornerstonedg.co.uk",
  phoneDisplay: "07482 765599",
  phoneIntl: "+44 7482 765599",
  phoneHref: "tel:+447482765599",
  baseLocation: "Based in Brentwood, Essex",
  serviceAreaLabel: "Serving Essex & Greater London",
  areaServed: ["Brentwood", "Essex", "Greater London"] as const,
  defaultTitle: "Digital Growth Agency Essex | Cornerstone Digital",
  titleTemplate: "%s | Cornerstone Digital",
  defaultDescription:
    "Web design, SEO, AI search, social media and automation to help established businesses attract customers and scale across Essex and Greater London.",
  ogImage: "/hero/cornerstone-hero-poster.jpg",
  socials: [
    {
      name: "Instagram",
      href: "https://www.instagram.com/cornerstone.digitaluk",
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/cornerstone-digital-85b600410/",
    },
    {
      name: "Facebook",
      href: "https://www.facebook.com/cornerstonedg",
    },
    {
      name: "TikTok",
      href: "https://www.tiktok.com/@cornerstonedigitaluk",
    },
  ] as readonly SocialProfile[],
  // Phase 1 (homepage review): route service tiles, plan details and footer
  // service links to the live /services hub so no link 404s or opens unmigrated
  // service copy. Switch to dedicated /services/<slug> routes in Phase 2 once
  // services.json is transferred.
  serviceLinks: {
    websiteDesign: "/services", // Phase 2: /services/website-design
    websiteRedesign: "/services", // Phase 2: /services/website-redesign
    ecommerceWebsites: "/services", // Phase 2: /services/ecommerce-websites
    seo: "/services", // Phase 2: /services/seo
    localSeo: "/services", // Phase 2: /services/local-seo
    aiSearchOptimisation: "/services", // Phase 2: /services/ai-search-optimisation
    socialMediaManagement: "/services", // Phase 2: /services/social-media-management
    crmAutomation: "/services", // Phase 2: /services/crm-automation
    aiAutomation: "/services", // Phase 2: /services/ai-automation
    websiteMaintenance: "/services", // Phase 2: /services/website-maintenance
  },
  homepageFaqs: [
    {
      q: "How can Cornerstone Digital help my business grow?",
      a: "We look at how customers find you, choose you and become customers, then connect website design, marketing and automation around your growth goals.",
    },
    {
      q: "How involved do I need to be during the project?",
      a: "We agree the strategy together, then ask for feedback and business information at key stages. We manage the delivery within the agreed scope.",
    },
    {
      q: "How long does it take to build a website?",
      a: "It depends on the pages, content and functionality your business needs. We agree the scope and delivery plan before work begins.",
    },
    {
      q: "Do you provide support after the website is launched?",
      a: "Yes. We offer hosting, maintenance and ongoing growth services, with support scoped around your website, marketing and business needs as they evolve.",
    },
    {
      q: "Can you help my business get found online?",
      a: "Yes. We use organic SEO, local search and AI search optimisation to reach relevant customers and support your wider customer acquisition strategy.",
    },
    {
      q: "Do you work with businesses outside Essex?",
      a: "Yes. Based in Brentwood, we work with businesses across Essex and Greater London, and collaborate remotely where the project is a good fit.",
    },
  ] as readonly HomepageFaq[],
} as const;

