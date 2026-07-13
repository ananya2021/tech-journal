import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/journal/breadcrumbs";
import { ProjectHeader } from "@/components/projects/project-header";
import { TechStackList } from "@/components/projects/tech-stack-list";
import { PostGrid } from "@/components/journal/post-grid";
import { getAllProjects, getProjectBySlug, getJournalsForProject } from "@/lib/projects";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description: project.description,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const journals = getJournalsForProject(slug);

  return (
    <PageWrapper>
      <Section className="pb-24 pt-16 sm:pt-20">
        <Container>
          <div className="mx-auto max-w-4xl">
            <Breadcrumbs
              items={[
                { label: "Projects", href: "/projects" },
                { label: project.title },
              ]}
            />

            <ProjectHeader project={project} />

            <div className="mb-14">
              <h2 className="mb-4 font-serif text-2xl text-foreground">
                Overview
              </h2>
              <p className="text-lg leading-relaxed text-foreground/90">
                {project.overview}
              </p>
            </div>

            <div className="mb-14">
              <h2 className="mb-4 font-serif text-2xl text-foreground">
                Tech Stack
              </h2>
              <TechStackList techStack={project.techStack} />
            </div>

            <div>
              <h2 className="mb-6 font-serif text-2xl text-foreground">
                Related Journals
              </h2>
              <PostGrid posts={journals} />
            </div>
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}