import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import RevealBatch from "@/components/RevealBatch";
import { CardGrid, WorkCard } from "@/components/WorkCard";
import BlogCategoryNav from "@/components/blog/BlogCategoryNav";
import blogData from "@/data/blog.json";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Guides, documentation, components, and web design techniques from Visuvate Studio.",
};

export default function BlogPage() {
  const catOptions = blogData.categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    count: c.postSlugs.length,
  }));

  return (
    <main className="relative isolate">
      <PageHeader lead="Our " trail="Blogs" />
      <BlogCategoryNav
        activeSlug={null}
        totalCount={blogData.posts.length}
        categories={catOptions}
      />
      <RevealBatch>
        <CardGrid mobileColumns={1}>
          {blogData.posts.map((post, idx) => (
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

