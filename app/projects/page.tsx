import type { Metadata } from "next";
import Link from "next/link";

import { PageWrapper } from "@/components/layout/page-wrapper";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { TechStackList } from "@/components/projects/tech-stack-list";
import { NewProjectDialog } from "@/components/projects/new-project-dialog";
import { getOwnerSession } from "@/lib/auth/session";
import { getAllProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I've worked on and things I'm building.",
};

export default async function ProjectsPage() {
  const [projects, session] = await Promise.all([
    getAllProjects(),
    getOwnerSession(),
  ]);
  const isOwner = Boolean(session);

  return (
    <PageWrapper>
      <Section className="pb-20 pt-16 sm:pt-20">
        <Container>
          <div className="mb-14 flex flex-col items-center gap-6 text-center">
            <div className="max-w-xl">
              <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Projects
              </p>
              <h1 className="text-balance font-serif text-4xl text-foreground sm:text-5xl">
                Things I&apos;ve built
              </h1>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                A record of what I&apos;ve worked on, and the journals written
                along the way.
              </p>
            </div>
            {isOwner && <NewProjectDialog />}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="block h-full"
              >
                <Card className="flex h-full flex-col justify-between">
                  <CardHeader>
                    <div className="mb-3">
                      <ProjectStatusBadge status={project.status} />
                    </div>
                    <CardTitle className="leading-snug">
                      {project.title}
                    </CardTitle>
                    <CardDescription className="leading-relaxed">
                      {project.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <TechStackList techStack={project.techStack} />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}
