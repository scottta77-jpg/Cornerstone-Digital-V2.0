import type { Metadata } from "next";
import Link from "next/link";
import AmbientShader from "@/components/AmbientShader";
import PageHeader from "@/components/PageHeader";
import BorderShine from "@/components/BorderShine";
import RevealBatch from "@/components/RevealBatch";
import { IconCloud } from "@/components/services/IconCloud";
import servicesCards from "@/data/services_cards.json";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Ten disciplines, one studio. Custom websites, redesigns, ecommerce, CMS, motion, UX strategy, performance optimization, and ongoing support.",
};

export default function ServicesPage() {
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

      <PageHeader lead="Our " trail="Services">
        <p className="mx-auto mt-8 max-w-[620px] text-center text-lead leading-[1.6] text-fg-muted">
          Ten disciplines, one studio. Every engagement draws on whichever of
          these the work actually needs — nothing bolted on to pad an invoice.
        </p>
      </PageHeader>

      <RevealBatch className="mx-auto max-w-[1425px] px-6 pb-[clamp(80px,10vw,140px)] md:px-8">
        <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:[&>*:last-child:nth-child(3n+1)]:col-start-2">
          {servicesCards.cards.map((card) => (
            <Link
              key={card.slug}
              data-reveal={true}
              href={`/services/${card.slug}`}
              className="group relative flex flex-col gap-3 rounded-[6px] border border-fg/12 bg-bg/30 p-[6px] pb-3 backdrop-blur-[14px] lg:gap-5 lg:rounded-[12px] lg:p-[10px] lg:pb-4"
            >
              <BorderShine />
              <div className="relative overflow-hidden rounded-[3px] lg:rounded-[6px]">
                {card.hasIconCloud ? (
                  <div
                    aria-hidden={true}
                    className="relative aspect-[16/10] overflow-hidden"
                    style={{
                      background:
                        "linear-gradient(168deg, #0B6BBE 0%, #084F92 46%, #052E58 100%)",
                    }}
                  >
                    <span
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(90% 80% at 18% 0%, rgba(255,255,255,0.16) 0%, transparent 55%)",
                      }}
                    />
                    <span
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          "radial-gradient(rgba(255,255,255,0.17) 1px, transparent 1px)",
                        backgroundSize: "13px 13px",
                        maskImage:
                          "radial-gradient(130% 110% at 50% 0%, #000 26%, transparent 76%)",
                        WebkitMaskImage:
                          "radial-gradient(130% 110% at 50% 0%, #000 26%, transparent 76%)",
                      }}
                    />
                    <div className="pointer-events-none absolute inset-0 grid place-items-center">
                      <IconCloud
                        images={servicesCards.localIconCloudImages}
                        size={205}
                      />
                    </div>
                  </div>
                ) : (
                  <div
                    dangerouslySetInnerHTML={{ __html: card.artworkHtml }}
                  />
                )}
              </div>

              <div className="flex flex-1 items-end justify-between gap-4 pl-2">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <h2 className="font-display text-[16px] leading-[1.25] font-medium tracking-h3 lg:text-[21px]">
                    {card.title}
                  </h2>
                  <p className="line-clamp-2 text-[13px] leading-[1.5] text-fg-muted lg:text-[14px]">
                    {card.summary}
                  </p>
                </div>
                <span className="hidden shrink-0 rounded-[10px] bg-fg/10 px-4 py-2.5 text-[14px] leading-none font-medium text-fg transition-colors group-hover:bg-fg/20 group-hover:text-fg-strong lg:inline-flex">
                  Explore
                </span>
              </div>
            </Link>
          ))}
        </div>
      </RevealBatch>
    </main>
  );
}

