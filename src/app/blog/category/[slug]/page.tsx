import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SplitHeading from "@/components/SplitHeading";
import RevealBatch from "@/components/RevealBatch";
import { CardGrid, WorkCard } from "@/components/WorkCard";
import BlogCategoryNav from "@/components/blog/BlogCategoryNav";
import blogData from "@/data/blog.json";

export function generateStaticParams() {
  return blogData.categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = blogData.categories.find((c) => c.slug === slug);
  if (!cat) return { title: "Category Not Found" };
  return {
    title: cat.seoTitle || cat.name,
    description: cat.seoDescription || cat.description,
  };
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = blogData.categories.find((c) => c.slug === slug);
  if (!cat) notFound();

  const posts = cat.postSlugs
    .map((s) => blogData.posts.find((p) => p.slug === s))
    .filter((p): p is (typeof blogData.posts)[number] => Boolean(p));

  const catOptions = blogData.categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    count: c.postSlugs.length,
  }));

  return (
    <main className="relative isolate">
      <header className="mx-auto max-w-[820px] px-6 pt-[clamp(80px,10vw,153px)] text-center md:px-8">
        <SplitHeading>
          <h1 className="font-display text-[clamp(38px,5vw,72px)] leading-[1] font-medium tracking-[-0.05em]">
            {cat.name}
          </h1>
        </SplitHeading>
        <p className="mx-auto mt-[24px] max-w-[640px] text-[17px] leading-[1.5] text-fg-subtle">
          {cat.description}
        </p>
      </header>

      <div className="pt-[clamp(32px,4vw,56px)]">
        <BlogCategoryNav
          activeSlug={cat.slug}
          totalCount={blogData.posts.length}
          categories={catOptions}
        />
      </div>

      <RevealBatch>
        <CardGrid mobileColumns={1}>
          {posts.map((post, idx) => (
            <div key={post.slug} data-reveal={true}>
              <WorkCard
                href={`/blog/${post.slug}`}
                eager={idx < 3}
                image={post.cardImage}
                title={post.title}
                sub={post.sub}
                action="Read post"
                aspect="16 / 9"
                focus="center"
              />
            </div>
          ))}
        </CardGrid>
      </RevealBatch>
    </main>
  );
}

