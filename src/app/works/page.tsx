import type { Metadata } from "next";
import HeroScreenWell from "@/components/works/studio/HeroScreenWell";
import ServicesParticleBento from "@/components/works/studio/ServicesParticleBento";
import ProjectsCurvedReel from "@/components/works/studio/ProjectsCurvedReel";
import TestimonialDragCarousel from "@/components/works/studio/TestimonialDragCarousel";
import "@/components/works/studio/studio.css";

export const metadata: Metadata = {
  title: "Works",
  description:
    "Selected websites, interactive digital experiences, and shipped client projects across every industry crafted by Cornerstone Digital.",
};

const MEDIA_BASE =
  "https://storage.googleapis.com/webild/default/templates/web-design-studio";

const SCREEN_STREAMS = [
  `${MEDIA_BASE}/wall/watch-maison.mp4`,
  `${MEDIA_BASE}/wall/car-showroom.mp4`,
  `${MEDIA_BASE}/wall/racing-driver.mp4`,
  `${MEDIA_BASE}/wall/prebiotic-soda.mp4`,
  `${MEDIA_BASE}/wall/craft-soda.mp4`,
  `${MEDIA_BASE}/wall/saas-product.mp4`,
  `${MEDIA_BASE}/wall/burger-restaurant.mp4`,
  `${MEDIA_BASE}/wall/seaside-hotel.mp4`,
  `${MEDIA_BASE}/wall/joes-coffee.mp4`,
  `${MEDIA_BASE}/wall/le-cercle.mp4`,
  `${MEDIA_BASE}/wall/essentia-safari.mp4`,
  `${MEDIA_BASE}/wall/bakery.mp4`,
  `${MEDIA_BASE}/wall/rev-productions.mp4`,
  `${MEDIA_BASE}/wall/kinimatic.mp4`,
  `${MEDIA_BASE}/wall/ecommerce-dark.mp4`,
];

const HERO_CHAPTERS = [
  {
    index: "01",
    title: "Every screen is a site we shipped.",
    description: "Watches, cars, coffee, safaris, hotels. Every one of them is live.",
    from: 0.14,
    to: 0.32,
    align: "left" as const,
  },
  {
    index: "02",
    title: "Scroll faster. The walls keep up.",
    description:
      "Dive and the screens spin with you. Climb back up and they turn the other way.",
    from: 0.36,
    to: 0.54,
    align: "right" as const,
  },
  {
    index: "03",
    title: "At the bottom, there's room for one more.",
    description: "Yours.",
    from: 0.58,
    to: 0.72,
    align: "left" as const,
  },
];

const SERVICE_ITEMS = [
  {
    title: "Web design",
    description:
      "Sites that look like nobody else's. Art direction, layouts and motion, designed screen by screen.",
    tags: ["Art direction", "UI design", "Motion"],
    icon: "browser" as const,
  },
  {
    title: "Development",
    description:
      "Fast, accessible builds on modern stacks. Animations that hold sixty frames.",
    tags: ["Next.js", "WebGL", "CMS"],
    icon: "code" as const,
  },
  {
    title: "Brand identity",
    description:
      "Names, logos, type and colour that carry from the homepage to the business card.",
    tags: ["Logo", "Visual system", "Guidelines"],
    icon: "nib" as const,
  },
  {
    title: "E-commerce",
    description:
      "Stores built to sell. Product pages and checkouts that turn browsers into buyers.",
    tags: ["Shopify", "Checkout", "Conversion"],
    icon: "bag" as const,
  },
  {
    title: "SEO & growth",
    description:
      "Search, analytics and steady experiments so the site keeps earning after launch.",
    tags: ["SEO", "Analytics", "A/B testing"],
    icon: "growth" as const,
  },
];

const FEATURED_WORKS = [
  {
    name: "Vauclair",
    category: "Watchmaker",
    year: "2026",
    imageSrc: `${MEDIA_BASE}/poster/watch-maison.jpg`,
    videoSrc: `${MEDIA_BASE}/reel/watch-maison.mp4`,
    href: "/works/auro",
  },
  {
    name: "Showroom 911",
    category: "Car dealer",
    year: "2026",
    imageSrc: `${MEDIA_BASE}/poster/car-showroom.jpg`,
    videoSrc: `${MEDIA_BASE}/reel/car-showroom.mp4`,
    href: "/works/averleigh",
  },
  {
    name: "Weeby",
    category: "Prebiotic soda",
    year: "2026",
    imageSrc: `${MEDIA_BASE}/poster/prebiotic-soda.jpg`,
    videoSrc: `${MEDIA_BASE}/reel/prebiotic-soda.mp4`,
    href: "/works/wallop",
  },
  {
    name: "Funkel",
    category: "Craft soda",
    year: "2025",
    imageSrc: `${MEDIA_BASE}/poster/craft-soda.jpg`,
    videoSrc: `${MEDIA_BASE}/reel/craft-soda.mp4`,
    href: "/works/rosy",
  },
  {
    name: "Solenne",
    category: "Seaside hotel",
    year: "2025",
    imageSrc: `${MEDIA_BASE}/poster/seaside-hotel.jpg`,
    videoSrc: `${MEDIA_BASE}/reel/seaside-hotel.mp4`,
    href: "/works/holm",
  },
  {
    name: "Keel",
    category: "SaaS",
    year: "2025",
    imageSrc: `${MEDIA_BASE}/poster/saas-product.jpg`,
    videoSrc: `${MEDIA_BASE}/reel/saas-product.mp4`,
    href: "/works/tarn",
  },
  {
    name: "Stack Shack",
    category: "Burger joint",
    year: "2025",
    imageSrc: `${MEDIA_BASE}/poster/burger-restaurant.jpg`,
    videoSrc: `${MEDIA_BASE}/reel/burger-restaurant.mp4`,
    href: "/works/tigre-tigre",
  },
];

const CLIENT_TESTIMONIALS = [
  {
    quote:
      "They understood that a watch is sold on detail. The site carries the same precision, and enquiries from new markets have nearly tripled.",
    name: "Julien Moreau",
    role: "Founder & CEO, Vauclair",
    imageSrc:
      "https://storage.googleapis.com/webild/default/templates/web-design-agency/portrait-smiling-man-with-beard-1600.webp",
    link: { text: "Read the case study", href: "#work" },
  },
  {
    quote:
      "Our website finally feels like arriving at the villa. Direct bookings now outpace the agencies for the first time in our history.",
    name: "Elena Rossi",
    role: "Owner, Villa Solenne",
    imageSrc:
      "https://storage.googleapis.com/webild/default/templates/web-design-agency/portrait-woman-with-curly-hair-1600.webp",
    link: { text: "Read the case study", href: "#work" },
  },
  {
    quote:
      "They shipped a complex product site on schedule, with a level of craft our team still points to. Trial signups rose 34% in the first month.",
    name: "Sophie Lang",
    role: "Chief Operating Officer, Keel",
    imageSrc:
      "https://storage.googleapis.com/webild/default/templates/web-design-agency/businesswoman-happy-be-back-work-1600.webp",
    link: { text: "Read the case study", href: "#work" },
  },
  {
    quote:
      "Buyers used to browse us on their phone and then drive to a bigger dealer. Now they book a viewing from the car page. Showroom visits are up 41% since launch.",
    name: "Marcus Hale",
    role: "Managing Director, Showroom 911",
    imageSrc:
      "https://storage.googleapis.com/webild/default/templates/web-design-agency/side-view-smiley-man-working-desk-1600.webp",
    link: { text: "Read the case study", href: "#work" },
  },
  {
    quote:
      "We came for a menu site and left with a brand. Online orders doubled in six weeks, and people tag the burgers with our new name on the wrapper.",
    name: "Ava Brennan",
    role: "Co-founder, Stack Shack",
    imageSrc:
      "https://storage.googleapis.com/webild/default/templates/web-design-agency/front-view-business-woman-suit-1600.webp",
    link: { text: "Read the case study", href: "#work" },
  },
];

export default function WorksPage() {
  return (
    <main className="relative isolate overflow-x-clip bg-black text-white">
      <div id="hero" data-section="hero" data-scene="true" className="contents">
        <HeroScreenWell
          brand="Cornerstone Works"
          screens={SCREEN_STREAMS}
          intro={{
            title: "Selected Works",
            description: "A web design studio. We build websites people fall into.",
          }}
          chapters={HERO_CHAPTERS}
          length={7}
          scrollHint="Scroll to dive"
          interactionHint="Hover to scatter · Drag to spin"
        />
      </div>

      <div id="services" data-section="services" data-scene="true">
        <ServicesParticleBento
          label="Services"
          title="What we build"
          description="One studio for everything your site needs, from the first sketch to the thousandth visitor."
          items={SERVICE_ITEMS}
        />
      </div>

      <div id="work" data-section="gallery" data-scene="true">
        <ProjectsCurvedReel
          label="Selected work"
          linkText="View project"
          items={FEATURED_WORKS}
        />
      </div>

      <div id="testimonials" data-section="testimonial">
        <TestimonialDragCarousel
          label="Kind words"
          title="Clients, in their words"
          description="Founders and teams on what changed once their new site went live."
          items={CLIENT_TESTIMONIALS}
          cta={{
            title: "Be our next story.",
            text: "Tell us what you are building.",
            button: "Start a project",
            href: "/contact",
          }}
          dragText="Drag"
        />
      </div>
    </main>
  );
}
