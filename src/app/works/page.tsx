import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import WorksGrid from "@/components/works/WorksGrid";
import worksData from "@/data/works.json";

export const metadata: Metadata = {
  title: "Works",
  description:
    "Selected websites, ecommerce stores, and digital experiences crafted by Visuvate.",
};

export default function WorksPage() {
  const items = worksData.map((w) => ({
    id: w.id,
    slug: w.slug,
    title: w.title,
    category: w.category,
    image: w.image,
    url: w.url,
  }));

  return (
    <main className="relative isolate">
      <PageHeader lead="Our " trail="Works" />
      <WorksGrid items={items} />
    </main>
  );
}

