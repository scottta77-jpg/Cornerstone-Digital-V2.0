import homeData from "@/data/home.json";
import HeroSection from "@/components/home/HeroSection";
import TechStackSection from "@/components/home/TechStackSection";
import IntroSection from "@/components/home/IntroSection";
import WorksCoilSection from "@/components/home/WorksCoilSection";
import ServicesSection from "@/components/home/ServicesSection";
import MarqueeStripSection from "@/components/home/MarqueeStripSection";
import PricingSection from "@/components/home/PricingSection";
import ApproachSection from "@/components/home/ApproachSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FaqsSection from "@/components/home/FaqsSection";

export default function HomePage() {
  return (
    <main>
      <HeroSection projects={homeData.heroProjects} />
      <TechStackSection />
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
    </main>
  );
}

