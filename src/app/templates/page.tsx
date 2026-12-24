import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import TemplatesGrid from "@/components/templates/TemplatesGrid";
import templatesData from "@/data/templates.json";

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Production-ready Framer and Wix Studio website templates crafted by Visuvate.",
};

export default function TemplatesPage() {
  return (
    <main className="relative isolate">
      <PageHeader lead="Tem" trail="plates">
        <p className="mx-auto mt-8 max-w-[640px] text-center text-lead leading-[1.6] text-fg-muted">
          Every template here began as a client project. These are the builds we
          liked enough to keep — rebuilt as clean starting points, priced at a
          fraction of the commission.
        </p>
      </PageHeader>
      <TemplatesGrid items={templatesData} />

      <section
        aria-labelledby="templates-how"
        className="mx-auto max-w-[1425px] px-6 pb-[clamp(80px,10vw,140px)] md:px-8"
      >
        <div className="mx-auto max-w-[720px]">
          <h2
            id="templates-how"
            className="font-display text-[clamp(26px,3vw,40px)] leading-[1.15] font-medium tracking-[-0.03em]"
          >
            How the templates work
          </h2>
          <div className="mt-6 flex flex-col gap-5 text-lead leading-[1.75] text-fg-muted">
            <p>
              Each template is a complete, production-ready site — pages,
              components, CMS collections where the design calls for them, and
              the animations you see in the preview. Nothing is a mockup: what
              you buy is the working build, running on Framer or Wix Studio,
              ready for your own content.
            </p>
            <p>
              Buying one takes you to the platform’s own marketplace, where
              payment and delivery are handled by Framer or Wix directly. You
              get the template into your own account immediately, edit
              everything in the platform’s visual editor, and publish under your
              own domain. No code is required to change text, images, colours or
              pages.
            </p>
            <p>
              Because each one started life as a commissioned project, the
              design decisions have already survived contact with a real
              business — the structure, the hierarchy and the responsive
              behaviour were built for a paying client, not assembled for a
              thumbnail.
            </p>
            <p>
              Framer and Wix Studio suit different situations, and each template
              names its platform on the card. Framer’s editor is the more
              design-led of the two — fast, canvas-first, and strong on
              animation. Wix Studio carries a broader business toolkit behind
              the site: ecommerce, bookings, members and payments are native
              rather than bolted on. If you already work in one of them, staying
              with it outweighs most other considerations; if you are starting
              fresh, pick by what the site has to do rather than by the editor.
            </p>
            <p>
              If a template is close but not quite right, we adapt them.
              Rebranding one around your identity, adding pages, or reworking
              sections costs far less than a from-scratch commission —{" "}
              <Link
                href="/contact"
                className="text-fg underline decoration-fg/30 underline-offset-4 transition-colors hover:decoration-fg"
              >
                tell us what you need
              </Link>{" "}
              and we’ll tell you honestly whether the template or a{" "}
              <Link
                href="/services/crafted-websites"
                className="text-fg underline decoration-fg/30 underline-offset-4 transition-colors hover:decoration-fg"
              >
                custom build
              </Link>{" "}
              serves you better.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

