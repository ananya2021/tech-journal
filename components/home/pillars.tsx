"use client";

import { motion } from "framer-motion";
import { Boxes, FlaskConical, NotebookText, Repeat2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface Pillar {
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
}

const PILLARS: Pillar[] = [
  {
    title: "Build",
    description: "Document the projects you ship, decisions you make, and the tools you reach for.",
    icon: Boxes,
    accent: "bg-accent-lavender/35",
  },
  {
    title: "Learn",
    description: "Capture research papers, courses, and ideas the moment they click.",
    icon: FlaskConical,
    accent: "bg-accent-sage/35",
  },
  {
    title: "Document",
    description: "Turn scattered notes into a structured, searchable notebook.",
    icon: NotebookText,
    accent: "bg-accent-dusty-blue/35",
  },
  {
    title: "Repeat",
    description: "Build the habit of reflection so knowledge compounds over time.",
    icon: Repeat2,
    accent: "bg-accent-peach/35",
  },
];

export function Pillars() {
  return (
    <Section>
      <Container>
        <div className="mx-auto mb-14 max-w-xl text-center">
          <h2 className="text-balance font-serif text-4xl text-foreground sm:text-5xl">
            A rhythm for lifelong learning
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Four simple movements that turn scattered curiosity into a
            structured practice.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar, index) => (
            <motion.div
              key={pillar.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.6,
                delay: index * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <Card className="h-full">
                <CardHeader>
                  <span
                    className={`mb-3 flex h-11 w-11 items-center justify-center rounded-full ${pillar.accent}`}
                  >
                    <pillar.icon className="h-5 w-5 text-foreground" strokeWidth={1.75} />
                  </span>
                  <CardTitle>{pillar.title}</CardTitle>
                  <CardDescription className="leading-relaxed">
                    {pillar.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </div>
      </Container>
    </Section>
  );
}