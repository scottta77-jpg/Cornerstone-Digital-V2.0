import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import blogData from "@/data/blog.json";
import SplitHeading from "@/components/SplitHeading";
import ParallaxDrift from "@/components/ParallaxDrift";
import RollText from "@/components/RollText";
import BorderShine from "@/components/BorderShine";
import RevealBatch from "@/components/RevealBatch";
import ArticleLightbox from "@/components/blog/ArticleLightbox";
import CodeCopyEnhancer from "@/components/blog/CodeCopyEnhancer";

export function generateStaticParams() {
  return blogData.posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = blogData.posts.find((p) => p.slug === slug);
  if (!post) return { title: "Post Not Found" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || undefined,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = blogData.posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const morePosts = post.moreSlugs
    .map((s) => blogData.posts.find((p) => p.slug === s))
    .filter((p): p is (typeof blogData.posts)[number] => Boolean(p));

  return (
    <main className="relative isolate">
      <header className="relative">
        <div className="mx-auto max-w-[964px] px-6 pt-[96px] md:px-8 md:pt-[153px]">
          <ParallaxDrift>
            <SplitHeading>
              <h1 className="text-center font-display text-[clamp(38px,5vw,72px)] leading-[1] font-medium tracking-[-0.05em] will-change-transform">
                {post.title}
              </h1>
            </SplitHeading>
          </ParallaxDrift>
        </div>

        <div className="relative z-10 mx-auto mt-[28px] max-w-[1182px] px-6 md:px-8">
          <div
            className="relative rounded-[20px] p-2 backdrop-blur-[10px]"
            style={{
              background: "color-mix(in srgb, var(--vv-bg) 80%, transparent)",
            }}
          >
            <span
              aria-hidden={true}
              className="pointer-events-none absolute top-0 left-1/2 h-px w-[600px] max-w-full -translate-x-1/2"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, var(--vv-card-line) 50%, transparent 100%)",
              }}
            />
            <span
              aria-hidden={true}
              className="pointer-events-none absolute inset-0 rounded-[20px]"
              style={{
                background:
                  "radial-gradient(58% 46% at 50% 0%, var(--vv-card-lift) 0%, var(--vv-card-lift-mid) 45%, transparent 78%)",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={post.title}
              className="relative block w-full rounded-[12px]"
              decoding="async"
              src={post.coverImage}
              style={{ aspectRatio: "1102 / 620", objectFit: "cover" }}
            />
          </div>
        </div>
      </header>

      <article
        className="article mt-[65px] pb-[82px]"
        dangerouslySetInnerHTML={{ __html: post.articleHtml }}
      />

      <CodeCopyEnhancer />
      <ArticleLightbox />

      {post.categories.length ? (
        <div className="mx-auto max-w-[964px] px-6 pb-[90px] md:px-8">
          <div
            className="flex flex-wrap items-center gap-3 border-t pt-6"
            style={{ borderColor: "var(--vv-card-line)" }}
          >
            <span className="text-[14px] text-fg-subtle">Filed under</span>
            {post.categories.map((c) => (
              <Link
                key={c.slug}
                href={`/blog/category/${c.slug}`}
                className="inline-flex h-[34px] items-center rounded-full border border-line bg-bg px-4 text-[15px] leading-none font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
              >
                <RollText text={c.name} />
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {morePosts.length ? (
        <section className="mx-auto max-w-[1400px] px-6 pb-[130px] md:px-8">
          <div className="mb-[35px] flex items-end justify-between gap-6">
            <h2 className="font-display text-[24px] leading-[1.1] font-medium tracking-[-0.02em]">
              More Blogs
            </h2>
            <Link
              href="/blog"
              className="inline-flex h-[38px] shrink-0 items-center rounded-full bg-fg/15 px-5 text-[14px] font-medium transition-colors hover:bg-fg/25"
            >
              <RollText text="All Blogs" />
            </Link>
          </div>
          <RevealBatch>
            <div className="grid gap-5 md:grid-cols-3">
              {morePosts.map((p) => (
                <Link
                  key={p.slug}
                  data-reveal={true}
                  href={`/blog/${p.slug}`}
                  className="group relative flex flex-col gap-4 rounded-[12px] border border-fg/12 bg-bg/30 p-[10px] pb-4 backdrop-blur-[14px]"
                >
                  <BorderShine />
                  <div
                    className="relative overflow-hidden rounded-[6px] bg-surface"
                    style={{ aspectRatio: "16 / 9" }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={p.title}
                      className="absolute inset-0 size-full object-cover object-center transition-[filter] duration-500 ease-brand group-hover:[filter:blur(7px)_brightness(0.62)]"
                      decoding="async"
                      loading="lazy"
                      src={p.cardImage}
                    />
                    <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-400 ease-brand group-hover:opacity-100">
                      <span className="vv-accent text-[clamp(20px,2vw,28px)] leading-none text-white">
                        Read post
                      </span>
                    </span>
                  </div>
                  <div className="pl-2">
                    <h3 className="truncate font-display text-[18px] leading-[1.25] font-medium tracking-h3 lg:text-[20px]">
                      {p.title}
                    </h3>
                    <p className="mt-1 text-[13px] text-fg-muted">{p.sub}</p>
                  </div>
                </Link>
              ))}
            </div>
          </RevealBatch>
        </section>
      ) : null}
    </main>
  );
}

