"use client";

import RollText from "./RollText";
import MobileCategoryMenu from "./MobileCategoryMenu";

export const ALL_CATEGORY = "All";

export function extractCategories<T extends { category?: string }>(items: T[]): string[] {
  const cats: string[] = [];
  for (const item of items) {
    if (item.category && !cats.includes(item.category)) {
      cats.push(item.category);
    }
  }
  return [ALL_CATEGORY, ...cats];
}

export function countCategories<T extends { category?: string }>(
  items: T[]
): Record<string, number> {
  const counts: Record<string, number> = { [ALL_CATEGORY]: items.length };
  for (const item of items) {
    if (item.category) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
  }
  return counts;
}

export default function CategoryFilter({
  categories,
  counts,
  active,
  onSelect,
  label,
}: {
  categories: string[];
  counts?: Record<string, number>;
  active: string;
  onSelect: (cat: string) => void;
  label: string;
}) {
  return (
    <div className="relative z-10 mx-auto max-w-[1425px] px-6 pb-[clamp(32px,4vw,56px)] md:px-8">
      <MobileCategoryMenu
        className="mx-auto w-full max-w-[380px] md:hidden"
        label={label}
        active={active}
        onSelect={onSelect}
        options={categories.map((c) => ({
          key: c,
          label: c,
          count: counts?.[c],
        }))}
      />
      <div
        role="tablist"
        aria-label={label}
        className="-m-1 hidden text-center [text-wrap:balance] md:block"
      >
        {categories.map((cat) => (
          <button
            key={cat}
            role="tab"
            aria-selected={active === cat}
            onClick={() => onSelect(cat)}
            className={`m-1 inline-block h-[34px] rounded-full border px-4 align-middle text-[15px] leading-none font-medium transition-colors ${
              active === cat
                ? "border-transparent bg-fg text-bg"
                : "border-line bg-bg text-fg-muted hover:border-line-strong hover:text-fg"
            }`}
          >
            <RollText text={cat} />
          </button>
        ))}
      </div>
    </div>
  );
}

