"use client";

import Link from "next/link";
import RollText from "@/components/RollText";
import MobileCategoryMenu, { type CategoryOption } from "@/components/MobileCategoryMenu";

export default function BlogCategoryNav({
  activeSlug,
  totalCount,
  categories,
}: {
  activeSlug: string | null;
  totalCount: number;
  categories: { slug: string; name: string; count: number }[];
}) {
  const options: CategoryOption[] = [
    { key: "all", label: "All", count: totalCount, href: "/blog" },
    ...categories.map((c) => ({
      key: c.slug,
      label: c.name,
      count: c.count,
      href: `/blog/category/${c.slug}`,
    })),
  ];

  const activeKey = activeSlug ?? "all";

  return (
    <nav
      aria-label="Blog categories"
      className="relative z-10 mx-auto max-w-[1425px] px-6 pb-[clamp(32px,4vw,56px)] md:px-8"
    >
      <MobileCategoryMenu
        className="mx-auto w-full max-w-[380px] md:hidden"
        label="Blog categories"
        active={activeKey}
        options={options}
      />
      <div className="hidden flex-wrap justify-center gap-2 md:flex">
        {options.map((opt) => {
          const isCurrent = opt.key === activeKey;
          return (
            <Link
              key={opt.key}
              href={opt.href!}
              aria-current={isCurrent ? "page" : undefined}
              className={`inline-flex h-[34px] items-center rounded-full border px-4 text-[15px] leading-none font-medium transition-colors ${
                isCurrent
                  ? "border-transparent bg-fg text-bg"
                  : "border-line bg-bg text-fg-muted hover:border-line-strong hover:text-fg"
              }`}
            >
              <RollText text={opt.label} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

