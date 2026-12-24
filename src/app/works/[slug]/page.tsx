import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import worksData from "@/data/works.json";
import SplitHeading from "@/components/SplitHeading";
import ParallaxDrift from "@/components/ParallaxDrift";
import RollText from "@/components/RollText";
import BorderShine from "@/components/BorderShine";
import RevealBatch from "@/components/RevealBatch";
import WorkCarousel from "@/components/works/WorkCarousel";

export function generateStaticParams() {
  return worksData.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = worksData.find((w) => w.slug === slug);
  if (!work) return { title: "Work Not Found" };
  return {
    title: work.seoTitle || work.title,
    description: work.seoDescription || undefined,
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const work = worksData.find((w) => w.slug === slug);
  if (!work) notFound();

  const moreProjects = work.moreSlugs
    .map((s) => worksData.find((w) => w.slug === s))
    .filter((w): w is (typeof worksData)[number] => Boolean(w));

  return (
    <main className="relative isolate">
      <header className="relative z-0 mx-auto max-w-[1425px] px-6 pt-[153px] md:px-8">
        <ParallaxDrift>
          <SplitHeading>
            <h1 className="text-center font-display text-[clamp(72px,11vw,160px)] leading-[1] font-medium tracking-[-0.05em] will-change-transform">
              {work.title}
            </h1>
          </SplitHeading>
        </ParallaxDrift>
      </header>

      <div className="relative z-10 mx-auto max-w-[1425px] px-0 md:px-8">
        <div
          className="relative rounded-[12px] backdrop-blur-[10px]"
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
            className="pointer-events-none absolute inset-0 rounded-[12px]"
            style={{
              background:
                "radial-gradient(58% 46% at 50% 0%, var(--vv-card-lift) 0%, var(--vv-card-lift-mid) 45%, transparent 78%)",
            }}
          />

          <div className="relative flex flex-col gap-6 pt-[50px] lg:gap-10">
            <section className="grid gap-8 px-4 lg:grid-cols-[1fr_0.5fr] lg:px-8">
              <div>
                <h2 className="font-display text-[20px] leading-[1.1] font-medium tracking-h3 lg:text-[24px] lg:leading-[1.2]">
                  Project Overview
                </h2>
                <div
                  className="mt-3 text-[14px] leading-[1.6] text-fg-muted lg:mt-5 lg:text-lead lg:leading-[1.7] [&_a]:text-fg [&_a]:underline [&_li]:mt-2 [&_p]:mt-4 [&_strong]:text-fg [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5"
                  dangerouslySetInnerHTML={{ __html: work.overviewHtml }}
                />
              </div>

              <div className="flex flex-wrap items-end justify-start gap-3 lg:justify-end">
                <Link
                  href="/works"
                  className="inline-flex items-center rounded-full border border-transparent bg-fg/15 px-[15px] py-[9px] text-[14px] leading-none font-medium transition-colors hover:bg-fg/25"
                >
                  <RollText text="See all work" />
                </Link>
                {work.url ? (
                  <a
                    href={work.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center rounded-full border border-transparent bg-fg px-[15px] py-[9px] text-[14px] leading-none font-medium text-bg transition-colors hover:bg-fg-strong"
                  >
                    <RollText text="Preview site" />
                  </a>
                ) : null}
              </div>
            </section>

            <dl
              className="mx-8 grid grid-cols-3 gap-8 border-t pt-6 sm:grid-cols-4 lg:pt-8"
              style={{ borderColor: "var(--vv-card-rule)" }}
            >
              <div className="flex flex-col items-center text-center">
                <dt className="order-3 mt-1.5 text-[14px] leading-[1.2] text-fg-subtle">
                  Industry
                </dt>
                <dd className="order-2 mt-3 text-[15px] leading-[1.2] font-medium text-fg">
                  {work.industry}
                </dd>
                <span aria-hidden={true} className="order-1 text-fg">
                  {work.industryIcon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt=""
                      className="vv-platform-logo size-[18px] object-contain"
                      decoding="async"
                      loading="lazy"
                      src={work.industryIcon}
                    />
                  ) : null}
                </span>
              </div>

              <div className="hidden flex-col items-center text-center sm:flex">
                <dt className="order-3 mt-1.5 text-[14px] leading-[1.2] text-fg-subtle">
                  Created
                </dt>
                <dd className="order-2 mt-3 text-[15px] leading-[1.2] font-medium text-fg">
                  {work.created}
                </dd>
                <span aria-hidden={true} className="order-1 text-fg">
                  <svg className="size-[18px]" fill="currentColor" viewBox="1 1 18 18">
                    <path d="M10 1a9 9 0 0 1 9 9 9 9 0 0 1-9 9 9 9 0 0 1-9-9 9 9 0 0 1 9-9m1 4a1 1 0 0 0-2 0v5a1 1 0 0 0 1 1h5a1 1 0 0 0 0-2h-4z" />
                  </svg>
                </span>
              </div>

              <div className="flex flex-col items-center text-center">
                <dt className="order-3 mt-1.5 text-[14px] leading-[1.2] text-fg-subtle">
                  Pages
                </dt>
                <dd className="order-2 mt-3 text-[15px] leading-[1.2] font-medium text-fg">
                  {work.pagesCount}
                </dd>
                <span aria-hidden={true} className="order-1 text-fg">
                  <svg className="size-[18px]" fill="currentColor" viewBox="1 2 18 16">
                    <path d="M12 2a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" />
                    <path d="M2.333 5c.369 0 .667.298.667.667v8.666a.666.666 0 0 1-.667.667A1.333 1.333 0 0 1 1 13.667V6.333C1 5.597 1.597 5 2.333 5" />
                    <path d="M17.667 5C18.403 5 19 5.597 19 6.333v7.334c0 .736-.597 1.333-1.333 1.333a.666.666 0 0 1-.667-.667V5.667c0-.369.298-.667.667-.667" />
                  </svg>
                </span>
              </div>

              <div className="flex flex-col items-center text-center">
                <dt className="order-3 mt-1.5 text-[14px] leading-[1.2] text-fg-subtle">
                  Platform
                </dt>
                <dd className="order-2 mt-3 text-[15px] leading-[1.2] font-medium text-fg">
                  {work.platform}
                </dd>
                <span aria-hidden={true} className="order-1 text-fg">
                  {work.platformIcon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt=""
                      className="vv-platform-logo size-[18px] object-contain"
                      decoding="async"
                      loading="lazy"
                      src={work.platformIcon}
                    />
                  ) : null}
                </span>
              </div>
            </dl>

            <WorkCarousel shots={work.shots} alt={work.title} />
          </div>
        </div>
      </div>

      {work.acts.length ? (
        <section className="mx-auto max-w-[1425px] px-4 pt-[36px] md:px-8 md:pt-[96px]">
          <RevealBatch selector="[data-act]">
            <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
              {work.acts.map((act) => (
                <div
                  key={act.title}
                  data-act={true}
                  className="group relative flex flex-col overflow-hidden rounded-[12px] border border-fg/12 backdrop-blur-[12px]"
                  style={{
                    background:
                      "color-mix(in srgb, var(--vv-bg) 42%, transparent)",
                  }}
                >
                  <span
                    aria-hidden={true}
                    className="pointer-events-none absolute top-0 left-1/2 h-px w-[180px] max-w-[70%] -translate-x-1/2"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--vv-card-line) 52%, transparent) 50%, transparent 100%)",
                    }}
                  />
                  <span
                    aria-hidden={true}
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(58% 46% at 50% 0%, color-mix(in srgb, var(--vv-card-lift) 38%, transparent) 0%, color-mix(in srgb, var(--vv-card-lift-mid) 38%, transparent) 45%, transparent 78%)",
                    }}
                  />
                  <BorderShine />
                  <div className="relative flex flex-1 flex-col p-7 md:p-8">
                    <h2 className="font-display text-[20px] leading-[1.1] font-medium tracking-h3 lg:text-[24px] lg:leading-[1.2]">
                      {act.title}
                    </h2>
                    <p className="mt-3 text-[14px] leading-[1.6] text-fg-muted lg:mt-4 lg:text-[16px] lg:leading-[1.7]">
                      {act.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </RevealBatch>
        </section>
      ) : null}

      <section className="mx-auto max-w-[1425px] px-4 pt-[36px] md:px-8 md:pt-[96px]">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.5fr]">
          <div>
            <h2 className="font-display text-[20px] leading-[1.1] font-medium tracking-h3 lg:text-[24px] lg:leading-[1.2]">
              About the Project
            </h2>
            <div
              className="mt-3 text-[14px] leading-[1.6] text-fg-muted lg:mt-5 lg:text-lead lg:leading-[1.7] [&_a]:text-fg [&_a]:underline [&_li]:mt-2 [&_p]:mt-5 [&_strong]:text-fg [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: work.aboutHtml }}
            />
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:flex lg:flex-col lg:pl-[132px]">
            {work.pagesList.length ? (
              <div>
                <h3 className="text-[15px] leading-[1.2] font-medium text-fg">
                  Pages
                </h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {work.pagesList.map((p) => (
                    <li
                      key={p.name}
                      className="flex items-center gap-2.5 text-[15px] text-fg-muted"
                    >
                      {p.icon ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          alt=""
                          className="vv-service-icon size-4 shrink-0"
                          decoding="async"
                          loading="lazy"
                          src={p.icon}
                        />
                      ) : null}
                      {p.name}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {work.featuresList.length ? (
              <div>
                <h3 className="text-[15px] leading-[1.2] font-medium text-fg">
                  Features
                </h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {work.featuresList.map((f) => (
                    <li
                      key={f.name}
                      className="flex items-center gap-2.5 text-[15px] text-fg-muted"
                    >
                      {f.icon ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          alt=""
                          className="vv-service-icon size-4 shrink-0"
                          decoding="async"
                          loading="lazy"
                          src={f.icon}
                        />
                      ) : null}
                      {f.name}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {moreProjects.length ? (
        <RevealBatch className="mx-auto max-w-[1425px] pt-[100px] pb-[130px] max-sm:overflow-x-clip sm:px-6 md:px-8">
          <div className="mb-8 flex items-center justify-between gap-4 px-4 sm:px-0">
            <h2 className="font-display text-[20px] leading-[1.1] font-medium tracking-h3 lg:text-[24px] lg:leading-[1.2]">
              More Projects
            </h2>
            <Link
              href="/works"
              className="inline-flex items-center rounded-full border border-transparent bg-fg/15 px-[15px] py-[9px] text-[14px] leading-none font-medium transition-colors hover:bg-fg/25"
            >
              <RollText text="All Projects" />
            </Link>
          </div>
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {moreProjects.map((p) => (
              <Link
                key={p.slug}
                data-reveal={true}
                href={`/works/${p.slug}`}
                className="group relative w-[72vw] max-w-[280px] shrink-0 snap-start rounded-[6px] border border-fg/12 bg-bg/30 p-[6px] pb-3 backdrop-blur-[14px] sm:w-auto sm:max-w-none lg:rounded-[12px] lg:p-[10px] lg:pb-4"
              >
                <BorderShine />
                <div
                  className="relative overflow-hidden rounded-[3px] bg-surface lg:rounded-[6px]"
                  style={{ aspectRatio: "4 / 3" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={p.title}
                    className="absolute inset-x-0 top-0 w-full transition-[filter] duration-500 ease-brand group-hover:[filter:blur(7px)_brightness(0.62)]"
                    decoding="async"
                    loading="lazy"
                    src={p.image}
                  />
                  <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-400 ease-brand group-hover:opacity-100">
                    <span className="vv-accent text-[clamp(20px,2vw,28px)] leading-none text-white">
                      View Project
                    </span>
                  </span>
                </div>
                <div className="mt-3 pl-2 lg:mt-4 lg:pl-3">
                  <h3 className="truncate font-display text-[16px] leading-[1.25] font-medium tracking-h3 lg:text-[20px]">
                    {p.title}
                  </h3>
                  <p className="mt-[2px] truncate text-[13px] leading-[1.4] text-fg-muted lg:text-[16px]">
                    {p.category}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </RevealBatch>
      ) : null}
    </main>
  );
}

