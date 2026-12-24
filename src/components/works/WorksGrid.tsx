"use client";

import { useMemo, useState } from "react";
import CategoryFilter, {
  ALL_CATEGORY,
  countCategories,
  extractCategories,
} from "@/components/CategoryFilter";
import { CardGrid, WorkCard } from "@/components/WorkCard";
import RevealBatch from "@/components/RevealBatch";

export interface WorkListItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  image: string;
  url?: string;
}

export default function WorksGrid({ items }: { items: WorkListItem[] }) {
  const [active, setActive] = useState(ALL_CATEGORY);
  const categories = useMemo(() => extractCategories(items), [items]);
  const counts = useMemo(() => countCategories(items), [items]);
  const filtered =
    active === ALL_CATEGORY
      ? items
      : items.filter((w) => w.category === active);

  return (
    <>
      <CategoryFilter
        categories={categories}
        counts={counts}
        active={active}
        onSelect={setActive}
        label="Work categories"
      />
      <RevealBatch refresh={active}>
        <CardGrid>
          {filtered.map((item, idx) => (
            <div key={item.id} data-reveal={true}>
              <WorkCard
                href={`/works/${item.slug}`}
                eager={idx < 3}
                image={item.image}
                title={item.title}
                action="Visit site"
                actionHref={item.url}
                sub={item.category}
              />
            </div>
          ))}
        </CardGrid>
      </RevealBatch>
    </>
  );
}

