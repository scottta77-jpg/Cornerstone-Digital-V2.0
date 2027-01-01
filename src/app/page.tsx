import type { Metadata } from "next";
import homeData from "@/data/home.json";
import { BRAND } from "@/lib/brand";
import HeroSection from "@/components/home/HeroSection";
import IntroSection from "@/components/home/IntroSection";
import WorksCoilSection from "@/components/home/WorksCoilSection";
import ServicesSection from "@/components/home/ServicesSection";
import MarqueeStripSection from "@/components/home/MarqueeStripSection";
import PricingSection from "@/components/home/PricingSection";
import ApproachSection from "@/components/home/ApproachSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FaqsSection from "@/components/home/FaqsSection";

export const metadata: Metadata = {
  title: {
    absolute: BRAND.defaultTitle,
  },
  description: BRAND.defaultDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: BRAND.defaultTitle,
    description: BRAND.defaultDescription,
    url: "/",
  },
  twitter: {
    title: BRAND.defaultTitle,
    description: BRAND.defaultDescription,
  },
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: BRAND.homepageFaqs.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function HomePage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }}
      />
      <HeroSection />
      <div id="home-curtain" className="hh-page-curtain">
        <IntroSection />
        <WorksCoilSection items={homeData.coilItems} />
        <ServicesSection />
        <MarqueeStripSection />
        <PricingSection />
        <ApproachSection />
        <TestimonialsSection
          items={homeData.testimonials}
          stats={homeData.stats}
        />
        <FaqsSection />
      </div>
    </main>
  );
}

