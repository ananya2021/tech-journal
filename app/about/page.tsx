import type { Metadata } from "next";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "About",
  description: "Why Tech Journal exists.",
};

export default function AboutPage() {
  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto flex max-w-2xl flex-col gap-20">
            <div className="text-center">
              <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                About
              </p>
              <h1 className="text-balance font-serif text-4xl text-foreground sm:text-5xl">
                Why I built this
              </h1>
            </div>

            <section>
              <h2 className="mb-5 font-serif text-2xl text-foreground">
                Why I Built This
              </h2>
              <div className="flex flex-col gap-6 text-lg leading-relaxed text-foreground/90">
                <p>
                  I built this website because I wanted a place to document
                  everything I learn, without the pressure of making every
                  project worthy of GitHub or every achievement worthy of
                  LinkedIn.
                </p>
                <p>
                  Learning is messy. Most of it happens in small, quiet
                  discoveries that are never shared publicly — a bug finally
                  understood, a paper half-read at midnight, an idea
                  scribbled down before it disappears. This website exists to
                  preserve those moments.
                </p>
              </div>
            </section>

            <section>
              <h2 className="mb-5 font-serif text-2xl text-foreground">
                What You&apos;ll Find Here
              </h2>
              <dl className="flex flex-col gap-6">
                <div>
                  <dt className="font-serif text-xl text-foreground">Journals</dt>
                  <dd className="mt-1 text-lg leading-relaxed text-foreground/90">
                    What I learned.
                  </dd>
                </div>
                <div>
                  <dt className="font-serif text-xl text-foreground">Collections</dt>
                  <dd className="mt-1 text-lg leading-relaxed text-foreground/90">
                    Organised learning paths.
                  </dd>
                </div>
                <div>
                  <dt className="font-serif text-xl text-foreground">Projects</dt>
                  <dd className="mt-1 text-lg leading-relaxed text-foreground/90">
                    Things I actually built or researched.
                  </dd>
                </div>
                <div>
                  <dt className="font-serif text-xl text-foreground">Research</dt>
                  <dd className="mt-1 text-lg leading-relaxed text-foreground/90">
                    Ideas that are still evolving.
                  </dd>
                </div>
              </dl>
            </section>

            <section>
              <h2 className="mb-5 font-serif text-2xl text-foreground">
                My Philosophy
              </h2>
              <div className="flex flex-col gap-6 text-lg leading-relaxed text-foreground/90">
                <p>
                  Consistency over perfection. The goal here isn&apos;t to
                  appear like an expert — it&apos;s to become one, slowly, by
                  learning continuously and writing it down along the way.
                </p>
              </div>
            </section>

            <section className="border-t border-border pt-14 text-center">
              <h2 className="mb-5 font-serif text-2xl text-foreground">
                A Small Note
              </h2>
              <p className="mx-auto max-w-lg text-lg leading-relaxed text-foreground/90">
                If any of this resonates with you, I&apos;d encourage you to
                start documenting your own journey too — not for anyone else,
                just for the version of you a year from now who will want to
                remember how it happened. This website is a work in progress, 
                just like my learning journey. I&apos;m continuously adding journals, 
                projects, and ideas as I learn new things.
              </p>

            </section>
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}
