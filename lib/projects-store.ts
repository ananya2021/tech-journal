import fs from "fs";
import path from "path";

import type { ProjectDefinition } from "@/types/project";
import { PROJECTS as SEED_PROJECTS } from "@/lib/projects";
import { slugify } from "@/lib/slug";

const PROJECTS_FILE = path.join(
  process.cwd(),
  "content",
  "meta",
  "projects.json"
);

function ensureFile(): void {
  const dir = path.dirname(PROJECTS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(PROJECTS_FILE)) {
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(SEED_PROJECTS, null, 2), "utf-8");
  }
}

export function readProjectDefinitions(): ProjectDefinition[] {
  ensureFile();
  const raw = fs.readFileSync(PROJECTS_FILE, "utf-8");
  try {
    const parsed = JSON.parse(raw) as ProjectDefinition[];
    return Array.isArray(parsed) ? parsed : SEED_PROJECTS;
  } catch {
    return SEED_PROJECTS;
  }
}

export function writeProjectDefinitions(projects: ProjectDefinition[]): void {
  ensureFile();
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2), "utf-8");
}

export function addProjectDefinition(input: {
  title: string;
  description: string;
  status: "completed" | "ongoing";
  techStack: string[];
}): ProjectDefinition {
  const projects = readProjectDefinitions();
  const baseSlug = slugify(input.title) || "project";
  let slug = baseSlug;
  let suffix = 2;
  while (projects.some((p) => p.slug === slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const newProject: ProjectDefinition = {
    slug,
    title: input.title.trim(),
    description: input.description.trim(),
    status: input.status,
    techStack: input.techStack,
    timeline: "2026 — Present",
    overview: input.description.trim(),
    progress: 0,
  };

  writeProjectDefinitions([...projects, newProject]);
  return newProject;
}