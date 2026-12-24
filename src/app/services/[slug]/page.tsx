import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import servicesData from "@/data/services.json";
import worksData from "@/data/works.json";
import AmbientShader from "@/components/AmbientShader";
import SplitHeading from "@/components/SplitHeading";
import RollText from "@/components/RollText";
import BorderShine from "@/components/BorderShine";
import RevealBatch from "@/components/RevealBatch";

export function generateStaticParams() {
  return servicesData.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const svc = servicesData.find((s) => s.slug === slug);
  if (!svc) return { title: "Service Not Found" };
  return {
    title: svc.seoTitle || svc.title,
    description: svc.seoDescription || svc.lead,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const svc = servicesData.find((s) => s.slug === slug);
  if (!svc) notFound();

  const recentWorks = svc.recentWorkSlugs
    .map((s) => worksData.find((w) => w.slug === s))
    .filter((w): w is (typeof worksData)[number] => Boolean(w));

  return (
    <main className="relative isolate">
      <AmbientShader className="fixed inset-0 -z-10" />
      <span
        aria-hidden={true}
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[280px]"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, var(--vv-bg) 92%)",
        }}
      />

      <header className="mx-auto max-w-[1425px] px-6 pt-[clamp(80px,9vw,130px)] pb-[clamp(40px,5vw,64px)] md:px-8">
        <Link
          href="/services"
          className="group inline-flex h-[42px] items-center gap-[10px] rounded-full border border-line-strong pr-[22px] pl-[7px] text-sm font-medium tracking-[-0.01em] transition-colors duration-300 hover:border-fg hover:bg-fg hover:text-bg"
        >
          <span className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-fg/10 transition-colors duration-300 group-hover:bg-bg/20">
            <svg
              aria-hidden={true}
              className="absolute top-1/2 left-1/2 -mt-[7px] -ml-[7px] size-3.5 -translate-x-0 transition-transform duration-[420ms] ease-brand group-hover:-translate-x-[220%]"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            <svg
              aria-hidden={true}
              className="absolute top-1/2 left-1/2 -mt-[7px] -ml-[7px] size-3.5 translate-x-[220%] transition-transform duration-[420ms] ease-brand group-hover:translate-x-0"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </span>
          <RollText text="All services" />
        </Link>

        <SplitHeading className="mt-10">
          <h1 className="font-display text-[clamp(40px,7vw,104px)] leading-[1] font-medium tracking-[-0.05em]">
            {svc.title}
          </h1>
        </SplitHeading>
      </header>

      <section className="mx-auto max-w-[1425px] px-6 pb-[clamp(56px,7vw,96px)] md:px-8">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_0.78fr]">
          <div className="max-w-[660px]">
            <p className="text-[clamp(20px,2vw,26px)] leading-[1.5] font-medium text-fg">
              {svc.lead}
            </p>
            {svc.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="mt-5 text-lead leading-[1.75] text-fg-muted"
              >
                {p}
              </p>
            ))}
          </div>

          <div className="relative h-fit rounded-[16px] border border-fg/12 bg-bg/30 p-7 backdrop-blur-[14px] lg:sticky lg:top-[104px]">
            <span
              aria-hidden={true}
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--vv-text-primary) 40%, transparent) 50%, transparent 100%)",
              }}
            />
            <h2 className="text-[12px] leading-none font-medium tracking-[0.14em] text-fg-subtle uppercase">
              What’s included
            </h2>
            <ul className="mt-6 flex flex-col gap-4">
              {svc.included.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-[15px] leading-[1.5] text-fg-strong"
                >
                  <svg
                    aria-hidden={true}
                    className="mt-[3px] size-[15px] shrink-0 text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.4"
                    viewBox="0 0 24 24"
                  >
                    <path d="m5 13 4 4L19 7" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className="mt-7 flex h-11 items-center justify-center rounded-full bg-fg text-[14px] font-medium text-bg transition-opacity hover:opacity-90"
            >
              <RollText text="Start a project" />
            </Link>
          </div>
        </div>
      </section>

      {recentWorks.length ? (
        <RevealBatch className="mx-auto max-w-[1425px] px-6 pb-[clamp(56px,7vw,96px)] md:px-8">
          <h2 className="mb-8 font-display text-[clamp(28px,3.4vw,44px)] leading-[1] font-medium tracking-h2">
            Recent work
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentWorks.map((w) => (
              <Link
                key={w.slug}
                data-reveal={true}
                href={`/works/${w.slug}`}
                className="group relative rounded-[12px] border border-fg/12 bg-bg/30 p-[10px] pb-4 backdrop-blur-[14px]"
              >
                <BorderShine />
                <div
                  className="relative overflow-hidden rounded-[6px] bg-surface"
                  style={{ aspectRatio: "4 / 3" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={w.title}
                    className="absolute inset-x-0 top-0 w-full transition-[filter] duration-500 ease-brand group-hover:[filter:blur(7px)_brightness(0.62)]"
                    decoding="async"
                    loading="lazy"
                    src={w.image}
                  />
                  <span className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-400 ease-brand group-hover:opacity-100">
                    <span className="vv-accent text-[clamp(20px,2vw,28px)] leading-none text-white">
                      View Project
                    </span>
                  </span>
                </div>
                <h3 className="mt-4 px-3 font-display text-[20px] leading-[1.2] font-medium tracking-h3">
                  {w.title}
                </h3>
              </Link>
            ))}
          </div>
        </RevealBatch>
      ) : null}

      <section className="mx-auto max-w-[1425px] px-6 pb-[clamp(80px,10vw,140px)] md:px-8">
        <div className="flex flex-col items-start gap-6 rounded-[12px] border border-fg/12 bg-bg/30 p-8 backdrop-blur-[14px] md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <h2 className="font-display text-[clamp(24px,2.6vw,34px)] leading-[1.15] font-medium tracking-h3">
              Need this for your project?
            </h2>
            <p className="mt-2 text-body-s text-fg-muted">
              Tell us where you are and we will tell you what it takes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center rounded-full border border-transparent bg-fg px-[15px] py-[9px] text-[14px] leading-none font-medium text-bg transition-colors hover:bg-fg-strong"
            >
              <RollText text="Get in touch" />
            </Link>
            {svc.nextSlug ? (
              <Link
                href={`/services/${svc.nextSlug}`}
                className="inline-flex items-center rounded-full border border-line-strong px-[15px] py-[9px] text-[14px] leading-none font-medium transition-colors hover:border-fg-subtle hover:bg-surface"
              >
                <RollText text={svc.nextLabel} />
              </Link>
            ) : null}
          </div>
        </div>

        {svc.otherServices.length ? (
          <ul className="mt-6 flex flex-wrap gap-2">
            {svc.otherServices.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/services/${o.slug}`}
                  className="inline-flex rounded-full border border-line px-4 py-2 text-body-s text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  {o.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </main>
  );
}

